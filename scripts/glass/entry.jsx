import React from "react";
import {createRoot} from "react-dom/client";
import {createPortal} from "react-dom";
import {GlassLayer} from "./glass-layer";
import {GlassLens} from "./glass-lens";

function attachGlass(host) {
  const root = createRoot(document.createDocumentFragment());
  host.dataset.glassHost = "";
  const group = host.hasAttribute("data-glass-group");
  const drop = host.querySelector(":scope > [data-glass-drop]");
  const draw = (value) => root.render(createPortal(
    group ? <>
      <GlassLayer surface="hybrid" swell={false} optics={{pointerLight:false}}/>
      <GlassLens surface="frosted" orientation="horizontal" value={value}/>
    </> : host.hasAttribute("data-glass-tinted") ?
      <GlassLayer material="tinted" droplet={drop ? (value ? "merged" : "apart") : "none"}/> :
      <GlassLayer surface="hybrid" pull/>, host));
  if (drop) {
    const sync = () => draw(host.matches(":hover,:focus-visible,:active"));
    for (const name of ["pointerenter","pointerleave","focus","blur","pointerdown","pointerup","pointercancel"])
      host.addEventListener(name,sync);
  }
  draw(null);
  return draw;
}

function setupGlassGroup(group) {
  const options = [...group.querySelectorAll(":scope > a, :scope > button")];
  const draw = attachGlass(group);
  const highlight = document.createElement("span");
  highlight.dataset.glassHighlight = "";
  highlight.setAttribute("aria-hidden","true");
  let hovered = null;

  function updateLens() {
    const selected = group.querySelector(':scope > :is([aria-current="location"],[aria-pressed="true"],.active)');
    const focused = options.find(option => option.matches(":focus-visible"));
    const target = hovered || focused || selected;
    if (target === highlight.parentElement) return;
    if (target) target.prepend(highlight);
    else highlight.remove();
    draw(target ? options.indexOf(target) : null);
  }

  for (const option of options) {
    const label = document.createElement("span");
    label.className = "glass-label";
    label.append(...option.childNodes);
    option.append(label);
    option.addEventListener("pointerenter", () => {
      hovered = option;
      updateLens();
    });
  }
  for (const name of ["pointerleave","pointercancel"]) group.addEventListener(name, () => {
    hovered = null;
    updateLens();
  });
  group.addEventListener("focusin", updateLens);
  group.addEventListener("focusout", () => requestAnimationFrame(updateLens));
  const observer = new MutationObserver(updateLens);
  for (const option of options) observer.observe(option, {
    attributeFilter:["aria-current","aria-pressed","class"]
  });
  updateLens();
}

document.querySelectorAll("[data-glass-group]").forEach(setupGlassGroup);
document.querySelectorAll("[data-glass-button]").forEach(attachGlass);
