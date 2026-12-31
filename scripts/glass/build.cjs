// Run with node build.cjs <checkout of github.com/bilalgursen/liquid-glass>
// npm install --no-save esbuild@0.28.2 react@19.3.1 react-dom@19.3.1
const fs = require("node:fs"), path = require("node:path");
const source = path.resolve(process.argv[2]);
const version = "64e81488d06060c6e5d3a4625a25d8fcf31afc0b";
const files = path.join(source,"src/components/liquid-glass");
const read = file => fs.readFileSync(file,"utf8");
const licenses = [path.join(source,"LICENSE"), ...["react","react-dom","scheduler"].map(name =>
  path.join(path.dirname(require.resolve(name + "/package.json")), "LICENSE"))];
require("esbuild").build({
  stdin:{contents:read(path.join(__dirname,"entry.jsx")),resolveDir:files,loader:"jsx"},
  // GlassLens uses radio/tab selectors upstream. These hosts contain real links.
  plugins:[{name:"links",setup(build){
    build.onLoad({filter:/glass-lens\.tsx$/},({path:file})=>({
      contents:read(file).replaceAll("root.dataset.glassTone === 'dark'", "document.documentElement.dataset.theme !== 'light'").replaceAll('[role="radio"], [role="tab"]','a[href], button'),loader:"tsx"
    }));
  }}],
  bundle:true, minify:true, jsx:"automatic", target:"es2020",
  nodePaths:require.resolve.paths("react").filter(p=>path.isAbsolute(p)),
  banner:{js:"/*! github.com/bilalgursen/liquid-glass "+version+"\n"+licenses.map(read).join("\n")+" */"},
  outfile:path.resolve(__dirname,"../../vendor/liquid-glass.js")
});
