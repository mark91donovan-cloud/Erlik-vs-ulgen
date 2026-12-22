module erlikvsulgen

go 1.24

require (
	github.com/golang/snappy v0.0.4
	github.com/nfnt/resize v0.0.0
	github.com/syndtr/goleveldb v1.0.0
	github.com/tc-hib/winres v0.3.1
	github.com/wailsapp/go-webview2 v1.0.23
	golang.org/x/sys v0.27.0
)

// Butun kutuphaneler paketin icinde: derleme internet istemez
replace (
	github.com/golang/snappy => ./kutuphane/snappy
	github.com/nfnt/resize => ./kutuphane/resize
	github.com/syndtr/goleveldb => ./kutuphane/goleveldb
	github.com/tc-hib/winres => ./kutuphane/winres
	github.com/wailsapp/go-webview2 => ./kutuphane/webview2
	golang.org/x/sys => ./kutuphane/xsys
)
