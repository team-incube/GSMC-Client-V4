// 첫 화면이 그려지기 전에 테마 클래스를 붙인다. 저장값(theme)이 있으면 그 테마로 고정하고, 없으면 시스템 테마를 따른다.
// 저장값이 없는 동안에는 시스템 테마가 바뀌면 바로 반영한다. 저장값은 ThemeToggle에서 시스템과 다른 테마를 골랐을 때만 남는다.
export const themeInitScript = `(function(){try{var m=window.matchMedia("(prefers-color-scheme: dark)");var r=document.documentElement;function a(d){r.classList.remove(d?"light":"dark");r.classList.add(d?"dark":"light");}var t=localStorage.getItem("theme");a(t?t==="dark":m.matches);m.addEventListener("change",function(e){try{if(!localStorage.getItem("theme"))a(e.matches);}catch(x){}});}catch(e){}})();`;
