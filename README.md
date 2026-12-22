# aira-s1-buddy

A browser-based editor and pattern manager for the Roland AIRA Compact S-1.

**[Open S-1 buddy](https://maxupp.github.io/aira-s1-buddy/)** in Chrome or Edge, which support Web MIDI. There is nothing to install.

## Features

- **Sound editor** laid out like the S-1's panel. It follows the hardware knobs live, with undo, exact values and double-click to reset.
- **Compare, mutate and hold.** Switch between a sound and your changes, try random mutations, and keep keys sounding while you turn knobs.
- **Sound bank** with 184 sounds in nine groups: bass, leads, pads, plucks and keys, ambient, drums, self-playing, effects and imitations. Demo loops let you hear them in context.
- **Your own sounds and favourites**, kept in your browser.
- **MIDI controllers.** Play the S-1 from another keyboard, and assign knobs and faders to its controls.
- **Pattern editor** for steps, notes, probability and motion, with copy, paste and undo across all 64 patterns.
- **Backup and restore** of patterns through the S-1's own drive mode.

## Basic usage

1. Connect the S-1 by USB, turn it on, open the app and allow MIDI.
2. Choose **Init sound**, or pick a sound in **Sound bank**. The S-1 can't report its settings, so this puts the app and the synth in step.
3. Shape the sound in **Sound**. Play with the on-screen keys, or A to K on your keyboard.
4. Name it and choose **Save** to keep it under **My sounds**.
5. To edit patterns, turn the S-1 on while holding PLAY, copy its `BACKUP` folder to your computer and choose **Open backup folder**. Save changed patterns into the drive's `RESTORE` folder. The app shows the steps for loading them.

Sounds are sent live and never overwrite a stored pattern. **Help** in the app lists all shortcuts.

## Development

```sh
npm install
npm run dev
npm test
```

To check the pattern file reader and writer against your own S-1 backup:

```sh
S1_BACKUP_DIR=/path/to/BACKUP npm test
```

Every change to `main` is tested and published to the hosted version.

## License

MIDI and pattern file encodings are adapted from [S1Utility](https://github.com/denzlobin/S1Utility) by denzlobin (GPL-3.0).
This project is licensed under GPL-3.0-or-later and is not affiliated with Roland.
