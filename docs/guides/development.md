# Local Development

`just start` runs the Worker on this machine and creates nothing in Cloudflare. It needs no credentials.

An edited file shows on the next request. Restart `just start` after adding a file or editing [`public/_headers`](../../public/_headers), because the local Worker reads both only when it starts.
