# Eight little doors

A countdown calendar for 4 to 11 December 2026. One door opens each day at 1:30am Adelaide time.

## Adding something behind a door

Put files in the folder for that day: `days/4` for 4 December, up to `days/11`.
Doors are built from the files in the order of their names.

| File | What it shows |
| --- | --- |
| `title.txt` | The name shown on the door once it is open (first line only) |
| `1-hello.txt` | A message. Any `.txt` file becomes a text block |
| `2-beach.jpg` | A photo (jpg, png, gif, webp) |
| `2-beach.jpg.txt` | A note under that photo |
| `3-video.mp4` | A video (mp4, mov, webm) |
| `4-voice.m4a` | A voice note (m4a, mp3, wav). Add `4-voice.m4a.txt` for a note under it |

Start names with numbers (`1-`, `2-`, `3-`) to control the order.

### From the GitHub website

1. Open the repo, go to `days`, then the day's folder.
2. Choose Add file, then Upload files, and drag your files in.
3. Choose Commit changes.

The site rebuilds within a minute or two. Files for a later day can be added early.
They stay off the public site until that day arrives, then appear within the hour.

## Settings

`config.json` holds the recipient's name, the page title, a short intro note and the timezone
that decides when each door opens. Edit it on GitHub the same way.

## Limits

GitHub's website accepts files up to 25 MB each. Compress long videos first.
