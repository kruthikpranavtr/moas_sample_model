# MOAS (prototype)

Early prototype of MOAS, a job recommendation and recruitment platform, built with plain HTML, CSS and JavaScript.

Live demo: https://kruthikpranavtr.github.io/moas_sample_model/

## What works

- Register with a demo code, log in, edit your profile
- Search, filter, sort and save jobs; post a job; apply and withdraw
- Job alerts with match counts, company list with follow, messages, resume storage and download
- Phone and desktop layouts

## Good to know

- There is no server. All data stays in the visitor's browser (localStorage, and IndexedDB for resume files).
- Login is only a demo: any password works, and passwords are not stored.
- Jobs, companies' ratings and messages are sample data, not real openings.

Open `index.html` through any static server to run it locally, for example `python3 -m http.server`.

The newer version, with a backend, is in [MOAS_NEW](https://github.com/kruthikpranavtr/MOAS_NEW).
