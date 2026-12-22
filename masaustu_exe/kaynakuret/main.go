// Exe'nin simgesini, sürüm bilgisini ve bildirimini (manifest) üretir: go run ./kaynakuret 0.15.6 simge.ico
package main

import (
	"log"
	"os"

	"github.com/tc-hib/winres"
	"github.com/tc-hib/winres/version"
)

func dene(err error) {
	if err != nil {
		log.Fatal(err)
	}
}

func main() {
	surum, ico := os.Args[1], os.Args[2]
	f, err := os.Open(ico)
	dene(err)
	simge, err := winres.LoadICO(f)
	dene(err)
	rs := winres.ResourceSet{}
	dene(rs.SetIcon(winres.ID(1), simge))
	rs.SetManifest(winres.AppManifest{
		ExecutionLevel: winres.AsInvoker, DPIAwareness: winres.DPIPerMonitorV2,
		Compatibility: winres.Win10AndAbove, UseCommonControlsV6: true, LongPathAware: true,
	})
	vi := version.Info{}
	vi.SetFileVersion(surum)
	vi.SetProductVersion(surum)
	for k, v := range map[string]string{
		version.ProductName: "Erlik vs Ülgen", version.FileDescription: "Erlik vs Ülgen",
		version.OriginalFilename: "Erlik vs Ulgen.exe", version.InternalName: "ErlikVsUlgen",
	} {
		dene(vi.Set(0x041F, k, v))
	}
	rs.SetVersionInfo(vi)
	o, err := os.Create("kaynak_windows_amd64.syso")
	dene(err)
	dene(rs.WriteObject(o, winres.ArchAMD64))
	dene(o.Close())
}
