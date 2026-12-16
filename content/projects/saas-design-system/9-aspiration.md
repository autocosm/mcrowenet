### I'd move iRCoder off Web Forms and redesign coding around the coder

The tokens and components already describe the product without tying it to a framework. The next step would carry them into a versioned library of standard web components, tested and documented, and migrate iRCoder screen by screen off .NET Web Forms. Shipping through live releases worked once, so I'd keep it: each migrated screen replaces its old version behind a flag, and component adoption becomes a number the team tracks.

With the UI no longer the bottleneck, I'd redesign the core task. I'd study where coders lose time today, then build one workspace where the procedure notes, suggested codes, and the reasons behind them sit side by side. AI would suggest codes and quote the source text behind each one, and the coder would always make the final call. I'd judge it by coding time and audit accuracy, not screens shipped.
