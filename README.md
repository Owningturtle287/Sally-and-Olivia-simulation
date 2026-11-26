# Sally & Olivia | The Living Room

An interactive, photo-inspired 3D simulation of Sally and Olivia spending time together. The room and characters are original stylized models. Sally wears the gray sweater and Olivia wears the checked top. The dialogue and actions are scripted for the simulation.

## Play

[Open the simulation](https://owningturtle287.github.io/Sally-and-Olivia-simulation/) or open the URL in the [GitHub Actions deployment summary](https://github.com/Owningturtle287/Sally-and-Olivia-simulation/actions/workflows/pages.yml).

- Choose a scene to watch them settle in, talk, laugh, walk around, pick up and sip from mugs, or pose together.
- Drag to orbit and pinch or scroll to zoom. The Room, Sofa, and Side controls change the view.
- Use Space to play or pause, 1–5 to select a scene, or the timeline to scrub forward and back.
- On iPhone, open the link in Safari, then choose **Share → Add to Home Screen**. On Android, open it in Chrome, then choose **Add to Home screen** or **Install app**. The deployed app can run offline after its first successful online load.

## Develop

Use Node.js 22 and a WebGL 2 browser.

```sh
npm ci
npm run dev
npm test
npm run build
```

The build output in `dist/` is static. To test the production build and offline support, run `npm run preview`. GitHub Actions builds and publishes pushes to `main`. If deploying from a fresh repository, first select **GitHub Actions** under **Settings → Pages → Build and deployment → Source**.
