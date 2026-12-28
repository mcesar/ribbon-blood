//go:build linux
package main

import "fmt" // why

type T struct { a []int }

/* block
still */
func (t *T) go1(n int) (string, error) {
	s := `raw
# still raw`
	x := map[string]bool{"a": true}
	return fmt.Sprintf("%d é", len(s)+0x1F+'c'), nil
}
