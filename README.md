# Reindeer Relay

A Christmas game for the whole family: 1 to 8 players sharing one computer, in English or Spanish.

Pull back, let go, and fly your reindeer through the wreath to deliver the gift. Bells along the way are a bonus. Each flight gets one hop in midair, and a second person can press Space to make it.

![Title screen: a reindeer in a red scarf carries a gift over a snowy village](docs/title.jpg)

## Play

**[Play in your browser](https://cmykxyz-007.github.io/ReindeerRelay/)** on a phone, tablet or computer. There is nothing to install.

To keep a copy that works without internet:

1. Open [Reindeer Relay.html](Reindeer%20Relay.html) and choose **Download raw file**.
2. Double-click the downloaded file. It opens in your web browser.

The download needs no account or installation. It is meant for a laptop or desktop; a phone may only preview it.

[START HERE.txt](START%20HERE.txt) covers the controls and both ways to play. También incluye las instrucciones en español.

## Change it

The code is in `src/`. Run `node build.cjs` to rebuild the game file. It needs Node.js and nothing else.

`node --test qa/*.test.cjs` checks the game rules. The browser checks in `qa/` also need [Playwright](https://playwright.dev), for example `node qa/slice.cjs`.

## License

The game, its drawings and its music are under the [MIT License](LICENSE). Use, change and share them freely, as long as you keep the copyright and license text with your copy.

The two fonts, Lilita One and Nunito, stay under the SIL Open Font License 1.1. See [Font licenses.txt](Font%20licenses.txt).
