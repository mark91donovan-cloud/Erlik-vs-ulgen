// Erlik vs Ülgen: tek dosyalık Windows uygulaması.
package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"runtime/debug"
	"slices"
	"strings"
	"syscall"
	"time"
	"unsafe"

	"github.com/wailsapp/go-webview2/pkg/edge"
	"github.com/wailsapp/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
)

const (
	baslik = "Erlik vs Ülgen"
	sinif  = "ErlikVsUlgenPencere"

	wsOverlapped = 0x00CF0000
	wsVisible    = 0x10000000
	wmKapat      = 0x8000 + 1 // WM_APP+1
	wmYenile     = 0x8000 + 2
)

var (
	user32   = windows.NewLazySystemDLL("user32.dll")
	gdi32    = windows.NewLazySystemDLL("gdi32.dll")
	kernel32 = windows.NewLazySystemDLL("kernel32.dll")

	pRegisterClassEx    = user32.NewProc("RegisterClassExW")
	pCreateWindowEx     = user32.NewProc("CreateWindowExW")
	pDefWindowProc      = user32.NewProc("DefWindowProcW")
	pDestroyWindow      = user32.NewProc("DestroyWindow")
	pShowWindow         = user32.NewProc("ShowWindow")
	pUpdateWindow       = user32.NewProc("UpdateWindow")
	pGetMessage         = user32.NewProc("GetMessageW")
	pTranslateMessage   = user32.NewProc("TranslateMessage")
	pDispatchMessage    = user32.NewProc("DispatchMessageW")
	pPostMessage        = user32.NewProc("PostMessageW")
	pPostQuitMessage    = user32.NewProc("PostQuitMessage")
	pLoadIcon           = user32.NewProc("LoadIconW")
	pLoadCursor         = user32.NewProc("LoadCursorW")
	pFindWindow         = user32.NewProc("FindWindowW")
	pIsIconic           = user32.NewProc("IsIconic")
	pSetForeground      = user32.NewProc("SetForegroundWindow")
	pSetWindowPos       = user32.NewProc("SetWindowPos")
	pGetWindowLong      = user32.NewProc("GetWindowLongPtrW")
	pSetWindowLong      = user32.NewProc("SetWindowLongPtrW")
	pGetWindowPlacement = user32.NewProc("GetWindowPlacement")
	pSetWindowPlacement = user32.NewProc("SetWindowPlacement")
	pMonitorFromWindow  = user32.NewProc("MonitorFromWindow")
	pGetMonitorInfo     = user32.NewProc("GetMonitorInfoW")
	pCreateSolidBrush   = gdi32.NewProc("CreateSolidBrush")
	pGetClientRect      = user32.NewProc("GetClientRect")
	pGetModuleHandle    = kernel32.NewProc("GetModuleHandleW")
)

type wndClassEx struct {
	size, style                        uint32
	wndProc                            uintptr
	clsExtra, wndExtra                 int32
	instance, icon, cursor, background uintptr
	menuName, className                *uint16
	iconSm                             uintptr
}
type rect struct{ sol, ust, sag, alt int32 }
type winMsg struct {
	hwnd           uintptr
	message        uint32
	wParam, lParam uintptr
	time           uint32
	x, y           int32
	_              uint32
}
type monitorInfo struct {
	size          uint32
	monitor, work rect
	flags         uint32
}
type windowPlacement struct {
	length, flags, showCmd uint32
	minX, minY, maxX, maxY int32
	normal                 rect
}

var (
	pencere  uintptr
	tarayici *edge.Chromium // genel değişken: pencere açık kaldıkça bellekte kalmalı
	hazir    bool
	kayit    *Kayit
	tamEkran bool
	oncekiYr windowPlacement
)

func u16(s string) *uint16 { p, _ := windows.UTF16PtrFromString(s); return p }

// Windows'un dili Türkçe değilse kabuk mesajları o dilde, yoksa İngilizce gösterilir (oyunun içindeki dil ayrı seçilir)
// sıra: Türkçe, İngilizce, Rusça, İspanyolca, Almanca
var ceviri = [][5]string{
	{"Kayıt klasörü oluşturulamadı:", "The save folder could not be created:", "Не удалось создать папку сохранений:", "No se pudo crear la carpeta de guardado:", "Der Speicherordner konnte nicht erstellt werden:"},
	{"Önceki sürümdeki ilerlemen otomatik taşınamadı.\n\nEski oyunu açıp Ayarlar > Kayıt dosyası bölümünden ilerlemeni dosyaya kaydedebilir, sonra burada aynı bölümden yükleyebilirsin.", "Your progress from the previous version could not be moved automatically.\n\nOpen the old game, export your progress from Settings > Save file, then import it here in the same place.", "Прогресс из прошлой версии не удалось перенести автоматически.\n\nОткрой старую игру, сохрани прогресс в файл в разделе Настройки > Файл сохранения и загрузи его здесь там же.", "No se pudo pasar automáticamente tu progreso de la versión anterior.\n\nAbre el juego antiguo, exporta tu progreso en Ajustes > Archivo de guardado e impórtalo aquí en el mismo sitio.", "Dein Fortschritt aus der vorigen Version konnte nicht automatisch übernommen werden.\n\nÖffne das alte Spiel, exportiere ihn unter Einstellungen > Speicherdatei und importiere ihn hier an derselben Stelle."},
	{"Oyun başlatılamadı:", "The game could not start:", "Игра не запустилась:", "No se pudo iniciar el juego:", "Das Spiel konnte nicht starten:"},
	{"Oyun penceresi açılamadı", "The game window could not be opened", "Не удалось открыть окно игры", "No se pudo abrir la ventana del juego", "Das Spielfenster konnte nicht geöffnet werden"},
	{"Oyun beklenmedik bir hatayla kapandı. İlerlemen kayıtlı.", "The game closed because of an unexpected error. Your progress is saved.", "Игра закрылась из-за неожиданной ошибки. Прогресс сохранён.", "El juego se cerró por un error inesperado. Tu progreso está guardado.", "Das Spiel wurde durch einen unerwarteten Fehler beendet. Dein Fortschritt ist gespeichert."},
	{"Oyun motoru kapandı. İlerlemen kayıtlı; oyunu yeniden açabilirsin.", "The game engine closed. Your progress is saved; you can open the game again.", "Движок игры закрылся. Прогресс сохранён; можно открыть игру снова.", "El motor del juego se cerró. Tu progreso está guardado; puedes abrirlo de nuevo.", "Die Spiel-Engine wurde beendet. Dein Fortschritt ist gespeichert; du kannst das Spiel neu öffnen."},
	{"Son ilerlemen diske yazılamadı. Diskin dolu olmadığını kontrol et.", "Your latest progress could not be written to disk. Check that the disk is not full.", "Последний прогресс не удалось записать на диск. Проверь, не заполнен ли диск.", "No se pudo escribir en el disco tu último progreso. Comprueba que no esté lleno.", "Dein letzter Fortschritt konnte nicht gespeichert werden. Prüfe, ob die Festplatte voll ist."},
	{"Oyun için Microsoft WebView2 gerekiyor ve bu bilgisayarda bulunamadı.\n\nTamam'a basınca Microsoft'un ücretsiz indirme sayfası açılacak. Kurduktan sonra oyunu yeniden başlat.", "The game needs Microsoft WebView2, which was not found on this computer.\n\nPress OK to open Microsoft's free download page. After installing it, start the game again.", "Игре нужен Microsoft WebView2, на этом компьютере он не найден.\n\nНажми OK, чтобы открыть бесплатную страницу загрузки Microsoft. После установки запусти игру снова.", "El juego necesita Microsoft WebView2 y no se encontró en este ordenador.\n\nPulsa Aceptar para abrir la página de descarga gratuita de Microsoft. Después vuelve a iniciar el juego.", "Das Spiel braucht Microsoft WebView2, das auf diesem Computer fehlt.\n\nMit OK öffnet sich Microsofts kostenlose Downloadseite. Starte das Spiel nach der Installation neu."},
}

func mesaj(metin string, simge uint32) {
	if d, err := windows.GetUserPreferredUILanguages(windows.MUI_LANGUAGE_NAME); err == nil && len(d) > 0 && !strings.HasPrefix(d[0], "tr") {
		k := 1
		for i, on := range []string{"ru", "es", "de"} {
			if strings.HasPrefix(d[0], on) {
				k = i + 2
			}
		}
		for _, c := range ceviri {
			metin = strings.Replace(metin, c[0], c[k], 1)
		}
	}
	windows.MessageBox(windows.HWND(pencere), u16(metin), u16(baslik), simge)
}

func main() {
	runtime.LockOSThread()

	// Oyun zaten açıksa ikinci kopya yerine açık pencereyi öne getir (iki kopya kaydı ezmesin)
	if _, err := windows.CreateMutex(nil, false, u16("Local\\ErlikVsUlgen-TekKopya")); err == windows.ERROR_ALREADY_EXISTS {
		h, _, _ := pFindWindow.Call(0, uintptr(unsafe.Pointer(u16(baslik))))
		if h != 0 {
			if simge, _, _ := pIsIconic.Call(h); simge != 0 {
				pShowWindow.Call(h, 9) // SW_RESTORE
			}
			pSetForeground.Call(h)
		}
		return
	}

	yerel, err := windows.KnownFolderPath(windows.FOLDERID_LocalAppData, 0)
	if err != nil {
		yerel = os.Getenv("LOCALAPPDATA")
	}
	veri := filepath.Join(yerel, "ErlikVsUlgen")
	if err := os.MkdirAll(veri, 0o755); err != nil {
		mesaj("Kayıt klasörü oluşturulamadı:\n"+veri+"\n\n"+err.Error(), windows.MB_ICONERROR)
		return
	}
	// Program çökerse nedeni hata.txt dosyasına yazılır
	if f, err := os.Create(filepath.Join(veri, "hata.txt")); err == nil {
		debug.SetCrashOutput(f, debug.CrashOptions{})
		f.Close()
	}
	kayit = kayitAc(veri)
	defer func() { kayit.diskeYaz() }()
	if kayit.bos() {
		eski, err := eskiKayit(filepath.Join(veri, "Kayit"))
		if err != nil {
			mesaj("Önceki sürümdeki ilerlemen otomatik taşınamadı.\n\nEski oyunu açıp Ayarlar > Kayıt dosyası bölümünden ilerlemeni dosyaya kaydedebilir, sonra burada aynı bölümden yükleyebilirsin.\n\n("+err.Error()+")", windows.MB_ICONWARNING)
		} else if len(eski) > 0 {
			kayit.degistir(func(m map[string]string) {
				for k, v := range eski {
					m[k] = v
				}
			})
			kayit.diskeYaz()
		}
	}

	surum, _ := webviewloader.GetAvailableCoreWebView2BrowserVersionString(webviewKlasoru())
	if surum == "" || slices.Contains(os.Args[1:], "--edge") { // --edge: kendi penceresi sorun çıkarırsa Edge ile aç
		yedekTarayici(veri)
		return
	}
	s, err := sunucuBaslat(kayit, false)
	if err != nil {
		mesaj("Oyun başlatılamadı:\n"+err.Error(), windows.MB_ICONERROR)
		return
	}
	pencereAc(s, veri)
}

func pencereAc(s *Sunucu, veri string) {
	windows.CoInitializeEx(0, windows.COINIT_APARTMENTTHREADED)
	ins, _, _ := pGetModuleHandle.Call(0)
	simge, _, _ := pLoadIcon.Call(ins, 1)
	imlec, _, _ := pLoadCursor.Call(0, 32512)
	firca, _, _ := pCreateSolidBrush.Call(0x00120A0D) // #0d0a12
	wc := wndClassEx{wndProc: windows.NewCallback(wndProc), instance: ins, icon: simge, iconSm: simge,
		cursor: imlec, background: firca, className: u16(sinif)}
	wc.size = uint32(unsafe.Sizeof(wc))
	pRegisterClassEx.Call(uintptr(unsafe.Pointer(&wc)))
	const varsayilan = 0x80000000 // CW_USEDEFAULT
	pencere, _, _ = pCreateWindowEx.Call(0, uintptr(unsafe.Pointer(u16(sinif))), uintptr(unsafe.Pointer(u16(baslik))),
		wsOverlapped, varsayilan, varsayilan, 1280, 760, 0, 0, ins, 0)
	if pencere == 0 {
		mesaj("Oyun penceresi açılamadı.", windows.MB_ICONERROR)
		return
	}
	pShowWindow.Call(pencere, 3) // SW_SHOWMAXIMIZED
	pUpdateWindow.Call(pencere)

	c := edge.NewChromium()
	tarayici = c
	c.DataPath = filepath.Join(veri, "WebView")
	c.AdditionalBrowserArgs = []string{"--autoplay-policy=no-user-gesture-required"}
	c.SetErrorCallback(func(err error) {
		if hazir {
			kayit.diskeYaz()
			mesaj("Oyun beklenmedik bir hatayla kapandı. İlerlemen kayıtlı.\n\n"+err.Error(), windows.MB_ICONERROR)
			os.Exit(1)
		}
		// Yerleşik motor açılamadı: Edge/Chrome penceresiyle devam et
		pShowWindow.Call(pencere, 0)
		yedekTarayici(veri)
		kayit.diskeYaz()
		os.Exit(0)
	})
	c.MessageCallback = func(m string, _ *edge.ICoreWebView2, _ *edge.ICoreWebView2WebMessageReceivedEventArgs) {
		if m == "kapat" {
			pPostMessage.Call(pencere, wmKapat, 0, 0)
		}
	}
	c.ContainsFullScreenElementChangedCallback = func(w *edge.ICoreWebView2, _ *edge.ICoreWebView2ContainsFullScreenElementChangedEventArgs) {
		if acik, err := w.GetContainsFullScreenElement(); err == nil {
			tamEkranYap(acik)
		}
	}
	c.ProcessFailedCallback = func(_ *edge.ICoreWebView2, a *edge.ICoreWebView2ProcessFailedEventArgs) {
		switch tur, _ := a.GetProcessFailedKind(); tur {
		case edge.COREWEBVIEW2_PROCESS_FAILED_KIND_BROWSER_PROCESS_EXITED:
			kayit.diskeYaz()
			mesaj("Oyun motoru kapandı. İlerlemen kayıtlı; oyunu yeniden açabilirsin.", windows.MB_ICONERROR)
			os.Exit(1)
		case edge.COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED:
			pPostMessage.Call(pencere, wmYenile, 0, 0)
		}
	}
	testAyari(c)
	c.Embed(pencere)
	hazir = true
	if a, err := c.GetSettings(); err == nil {
		a.PutAreDefaultContextMenusEnabled(false)
		a.PutAreDevToolsEnabled(false)
		a.PutIsStatusBarEnabled(false)
		a.PutIsZoomControlEnabled(false)
		a.PutAreBrowserAcceleratorKeysEnabled(false) // F5, Ctrl+P vb. oyunu bozmasın
		a.PutIsPinchZoomEnabled(false)
		a.PutIsSwipeNavigationEnabled(false)
	}
	c.SetBackgroundColour(0x0d, 0x0a, 0x12, 255)
	yerlestir()
	c.Navigate(s.kok + "/")
	odaklan()
	wmYenileAdres = s.kok + "/"

	var m winMsg
	for {
		r, _, _ := pGetMessage.Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
		if int32(r) <= 0 {
			return
		}
		pTranslateMessage.Call(uintptr(unsafe.Pointer(&m)))
		pDispatchMessage.Call(uintptr(unsafe.Pointer(&m)))
	}
}

var wmYenileAdres string

func wndProc(h, msg, w, l uintptr) uintptr {
	switch msg {
	case 0x0005: // WM_SIZE
		if hazir && w != 1 { // küçültülmüş değilse
			yerlestir()
		}
		return 0
	case 0x0003: // WM_MOVE
		if hazir {
			tarayici.NotifyParentWindowPositionChanged()
		}
		return 0
	case 0x0007: // WM_SETFOCUS
		if hazir {
			odaklan()
		}
		return 0
	case 0x02E0: // WM_DPICHANGED
		r := (*rect)(unsafe.Pointer(l))
		if !tamEkran {
			pSetWindowPos.Call(h, 0, uintptr(r.sol), uintptr(r.ust), uintptr(r.sag-r.sol), uintptr(r.alt-r.ust), 0x0014)
		}
		return 0
	case 0x0016: // WM_ENDSESSION: bilgisayar kapanıyor
		kayit.diskeYaz()
		return 0
	case wmYenile:
		tarayici.Navigate(wmYenileAdres)
		return 0
	case 0x0010, wmKapat: // WM_CLOSE
		if !hazir { // motor daha açılıyor
			kayit.diskeYaz()
			os.Exit(0)
		}
		tarayici.ShuttingDown()
		pDestroyWindow.Call(h)
		return 0
	case 0x0002: // WM_DESTROY
		hazir = false
		if !kapanisYaz() {
			mesaj("Son ilerlemen diske yazılamadı. Diskin dolu olmadığını kontrol et.", windows.MB_ICONWARNING)
		}
		pPostQuitMessage.Call(0)
		return 0
	}
	r, _, _ := pDefWindowProc.Call(h, msg, w, l)
	return r
}

// Kütüphanenin Resize/Focus işlevleri geçici bir hatada (ör. pencere küçültülürken) programı kapatır;
// bu ikisinde hata önemsizdir, o yüzden doğrudan denetleyici çağrılır.
func yerlestir() {
	var r edge.Rect
	pGetClientRect.Call(pencere, uintptr(unsafe.Pointer(&r)))
	if r.Right > 0 && r.Bottom > 0 {
		tarayici.GetController().PutBounds(r)
	}
}

func odaklan() {
	tarayici.GetController().MoveFocus(edge.COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC)
}

func kapanisYaz() bool { return kayit.diskeYaz() == nil }

func tamEkranYap(ac bool) {
	if ac == tamEkran {
		return
	}
	tamEkran = ac
	gwlStyle := -16
	stil, _, _ := pGetWindowLong.Call(pencere, uintptr(gwlStyle))
	if ac {
		oncekiYr.length = uint32(unsafe.Sizeof(oncekiYr))
		pGetWindowPlacement.Call(pencere, uintptr(unsafe.Pointer(&oncekiYr)))
		mi := monitorInfo{}
		mi.size = uint32(unsafe.Sizeof(mi))
		mon, _, _ := pMonitorFromWindow.Call(pencere, 2)
		pGetMonitorInfo.Call(mon, uintptr(unsafe.Pointer(&mi)))
		pSetWindowLong.Call(pencere, uintptr(gwlStyle), stil&^wsOverlapped)
		e := mi.monitor
		pSetWindowPos.Call(pencere, 0, uintptr(e.sol), uintptr(e.ust), uintptr(e.sag-e.sol), uintptr(e.alt-e.ust), 0x0220)
	} else {
		pSetWindowLong.Call(pencere, uintptr(gwlStyle), stil|wsOverlapped|wsVisible)
		pSetWindowPlacement.Call(pencere, uintptr(unsafe.Pointer(&oncekiYr)))
		pSetWindowPos.Call(pencere, 0, 0, 0, 0, 0, 0x0227)
	}
	if hazir {
		yerlestir()
	}
}

// yedekTarayici: WebView2 bulunmayan bilgisayarda oyunu Edge ya da Chrome'un adres çubuğu olmayan penceresinde açar.
func yedekTarayici(veri string) {
	var exe string
	for _, kok := range []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LOCALAPPDATA")} {
		for _, alt := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`} {
			p := filepath.Join(kok, alt)
			if _, err := os.Stat(p); exe == "" && kok != "" && err == nil {
				exe = p
			}
		}
	}
	if exe == "" {
		const adres = "https://developer.microsoft.com/microsoft-edge/webview2/consumer/"
		mesaj("Oyun için Microsoft WebView2 gerekiyor ve bu bilgisayarda bulunamadı.\n\nTamam'a basınca Microsoft'un ücretsiz indirme sayfası açılacak. Kurduktan sonra oyunu yeniden başlat.", windows.MB_ICONINFORMATION)
		windows.ShellExecute(0, u16("open"), u16(adres), nil, nil, 1)
		return
	}
	s, err := sunucuBaslat(kayit, true)
	if err != nil {
		mesaj("Oyun başlatılamadı:\n"+err.Error(), windows.MB_ICONERROR)
		return
	}
	c := exec.Command(exe, "--app="+s.kok+"/", "--user-data-dir="+filepath.Join(veri, "Tarayici"), "--start-maximized",
		"--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-background-mode",
		"--disable-features=Translate", "--autoplay-policy=no-user-gesture-required")
	c.SysProcAttr = &syscall.SysProcAttr{}
	if err := c.Start(); err != nil {
		mesaj("Oyun penceresi açılamadı:\n"+err.Error(), windows.MB_ICONERROR)
		return
	}
	bitti := make(chan struct{})
	go func() { c.Wait(); close(bitti) }()
	for {
		select {
		case <-bitti:
			return
		case <-time.After(time.Second):
			if s.pencereKapandi() {
				return
			}
		}
	}
}
