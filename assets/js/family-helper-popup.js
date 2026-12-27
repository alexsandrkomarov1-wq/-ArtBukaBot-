(function(){
"use strict";
const modal=document.querySelector("[data-family-helper]");
if(!modal)return;
const answer=modal.querySelector("[data-family-helper-answer]");
const closeButton=modal.querySelector("[data-family-helper-close]");
const content={
story:"На старой площади каждый камень хранит следы чьих-то шагов. Попробуйте найти на фасаде одну деталь, которую обычно не замечают, и придумать её историю.",
quiz:"Вопрос: почему у старинных зданий часто такие высокие окна? Подсказка: подумайте о дневном свете и о том, как раньше освещали большие комнаты.",
fact:"Архитекторы часто использовали симметрию, чтобы здание казалось спокойным и торжественным. Найдите вокруг себя пример симметрии.",
walk:"Выберите ближайшую красивую улицу или площадь. Найдите три детали: необычную дверь, украшение фасада и место, откуда открывается хороший вид."
};
let returnFocus=null;
function open(){
returnFocus=document.activeElement;
modal.hidden=false;
document.body.classList.add("family-helper-open");
closeButton.focus();
}
function close(){
modal.hidden=true;
document.body.classList.remove("family-helper-open");
if(returnFocus&&typeof returnFocus.focus==="function")returnFocus.focus();
}
document.addEventListener("click",function(event){
if(event.target.closest("[data-family-helper-open]:not([data-ira-chat-open])")){event.preventDefault();open();return;}
if(event.target.closest("[data-family-helper-close]")){close();return;}
const action=event.target.closest("[data-family-helper-action]");
if(action){answer.textContent=content[action.dataset.familyHelperAction]||"Выберите тему.";return;}
if(event.target===modal)close();
});
document.addEventListener("keydown",function(event){
if(modal.hidden)return;
if(event.key==="Escape"){close();return;}
if(event.key==="Tab"){
const focusable=Array.from(modal.querySelectorAll("button:not([disabled])"));
if(!focusable.length)return;
const first=focusable[0],last=focusable[focusable.length-1];
if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
}
});
})();