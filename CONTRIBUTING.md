# Contributing

Thanks for helping to make Lite Fonts better. The most useful things you can send are clear bug reports and ideas.

| You want to | Go to |
| --- | --- |
| Report a bug or ask for a change | [Issues](https://github.com/rahmanhp/litefonts/issues/new/choose) |
| Ask a question or talk an idea through | [Discussions](https://github.com/rahmanhp/litefonts/discussions) |
| Report a security problem | [SECURITY.md](./SECURITY.md), not a public issue |

Is a letter wrong? Name the family, the weight, the character and the app you see it in, and add a picture at a large size.

Components, icons and logos have their own places: [Lite](https://github.com/rahmanhp/lite/issues),
[Lite Icons](https://github.com/rahmanhp/liteicons/issues) and [Lite Logos](https://github.com/rahmanhp/litelogos/issues).

## Before you send code

The fonts and their packages are open under the [SIL Open Font License](./OFL.txt). The website and the build scripts are
public to read, but not open source (see [LICENSE](./LICENSE)). One person looks after all of it.

- **Open an issue first** and wait for an answer. A pull request without one may be closed, however good it is.
- Keep it to one small thing: a bug, a typo, a missing label for screen readers. New characters and changes to a letter
  start as an idea in Discussions.
- Send only your own work. When it is merged, it falls under the license of the part it changes: the SIL Open Font License
  for the fonts and their packages, [LICENSE](./LICENSE) for the rest.

## Pull requests

1. Fork the repository and start from `dev`. Pull requests go to `dev`, never to `staging` or `main`.
2. Set it up with [DEVELOPMENT.md](./DEVELOPMENT.md), and run the checks it lists before you push. [TESTING.md](./TESTING.md)
   explains the tests.
3. Never edit a font file by hand. Every change to a letter is code in `scripts/`, and the files are built from it.
4. Write commit messages as [Conventional Commits](https://www.conventionalcommits.org), such as `fix: keep the menu open`.
5. Fill in the pull request template, with a picture in Light and Dark when something looks different.

Never put passwords, tokens or personal data in a commit, an issue or a picture: everything here is public at once.
