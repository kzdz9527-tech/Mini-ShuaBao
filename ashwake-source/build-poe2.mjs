import { build } from 'esbuild';

const shimPlugin = {
  name: 'poe2-three-shim',
  setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: './ashwakeThreeShim.js', external: true }));
    b.onResolve({ filter: /^three\/examples\/jsm\/geometries\/RoundedBoxGeometry\.js$/ }, () => ({
      path: './ashwakeThreeShim.js',
      external: true,
    }));
  },
};

await build({
  entryPoints: ['poe2Entry.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  outfile: '../poe2/ashwakeWorld.js',
  plugins: [shimPlugin],
});
console.log('Built ../poe2/ashwakeWorld.js successfully');
