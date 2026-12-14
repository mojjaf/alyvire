# ALYVIRE

ALYVIRE is a static brand site built with HTML5, CSS, and vanilla JavaScript. The hero draws a ribbon of light with Canvas and pauses offscreen, when the tab is hidden, or when the visitor pauses it. The reduced-motion setting shows a static frame. The page content and anchor links work without JavaScript.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local site](http://127.0.0.1:8000/). No build or dependency installation is required.

## Deploy with GitHub Pages

1. Push the repository to GitHub with `main` as the default branch.
2. In the repository settings under **Pages**, select **GitHub Actions** as the publishing source.
3. Push to `main` or run **Deploy ALYVIRE to GitHub Pages** from the Actions tab. The workflow uploads the public website files and reports the deployment URL.

See [GitHub’s custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Deploy with Cloudflare Pages

1. Connect the GitHub repository when creating a Cloudflare Pages project.
2. Select `main` as the production branch and **None** as the framework preset. Leave the root directory and build command blank, and set the build output directory to `.`.
3. Deploy the project and verify the URL Cloudflare assigns.

See [Cloudflare’s Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/).

## Confirm the domain before launch

The contact address `hello@alyvire.com` and domain `alyvire.com` are provisional. Confirm domain ownership, configure the domain with your chosen host, and verify that the mailbox accepts incoming mail. If the hosting URL changes, update the absolute `og:url` and `og:image` values in `index.html`. The root `CNAME` records the proposed domain. The GitHub Actions deployment uses the custom domain setting in the repository’s Pages settings.
