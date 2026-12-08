#!/bin/sh
# Regenerate the screens from the design source files.
node tools/convert.mjs "${1:-design}" src/screens '{"H0-Hires.dc.html":"/hires","H1-Start.dc.html":"/new","H2-Review.dc.html":"/hire/ana/terms","H2c-Law.dc.html":"/hire/ana/terms/legal","H3-Wrong.dc.html":"/hire/ana/terms/expert","H4-Send.dc.html":"/hire/ana/review","H4b-Ana.dc.html":"/hire/ana/what-ana-sees","H5-Timeline.dc.html":"/hire/ana","H5-Scheduled.dc.html":"/hire/ana?sent=later","H5-Link.dc.html":"/hire/ana?sent=link"}' H0-Hires H1-Start H1b-Start-Several H2-Review H2c-Law H3-Wrong H4-Send H4b-Ana H5-Timeline
