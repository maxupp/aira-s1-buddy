# aira-s1-buddy

A browser-based editor and pattern manager for the Roland AIRA Compact S-1.

Use it at https://maxupp.github.io/aira-s1-buddy/ in Chrome or Edge, which support Web MIDI.

To run it yourself:

```sh
npm install
npm run dev
npm test
```

To check the pattern file reader and writer against your own S-1 backup:

```sh
S1_BACKUP_DIR=/path/to/BACKUP npm test
```

MIDI and pattern file encodings are adapted from [S1Utility](https://github.com/denzlobin/S1Utility) by denzlobin (GPL-3.0).
This project is licensed under GPL-3.0-or-later and is not affiliated with Roland.
