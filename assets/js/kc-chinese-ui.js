/* Chinese interface labels for the China landing route. All assets and logic are local. */
(()=>{
 "use strict";
 if(!/^zh(?:-|$)/i.test(document.documentElement.lang||""))return;
 const labels={
  "/":"首页","/status/":"历史记录","/tasks/":"我的任务","/media/":"回忆与家庭档案",
  "/events/":"活动日历","/family-board/":"地图与地理","/travel/":"旅行与城市",
  "/world-3d/":"圣彼得堡建筑","/museums/":"博物馆与艺术","/books/":"书籍与笔记",
  "/movement/":"瑜伽与健身","/journalism/":"新闻与故事","/music/":"音乐空间",
  "/generations/":"家族世代","/install/":"安装应用","/zh-cn/":"简体中文",
  "/account/":"个人空间","/about/":"关于"
 };
 const descriptions={
  "/status/":"项目记录与更新","/tasks/":"本地清单和提醒","/media/":"照片、视频、音频和文档",
  "/events/":"家庭活动与纪念日","/family-board/":"家庭地图与地点","/travel/":"城市漫步与旅行记忆",
  "/world-3d/":"城市全景与建筑导览","/museums/":"艺术、展览与收藏","/books/":"阅读、电子书与个人文字",
  "/movement/":"瑜伽、健身与自我关怀","/journalism/":"创意、采访与报道","/music/":"音乐与聆听",
  "/generations/":"家庭故事与世代记忆","/install/":"手机和电脑快捷方式"
 };
 const base=(document.documentElement.dataset.baseurl||"").replace(/\/$/,"");
 const route=a=>{try{return new URL(a.href,location.href).pathname.replace(base,"")||"/"}catch(_){return""}};
 document.querySelectorAll(".kc-menu-item[href],header nav a[href]").forEach(a=>{
  const p=route(a),label=labels[p];if(!label)return;
  const strong=a.querySelector("strong");if(strong)strong.textContent=label;else if(!a.classList.contains("nav-account"))a.textContent=label;
  const small=a.querySelector("small");if(small&&descriptions[p])small.textContent=descriptions[p];
  if(p==="/zh-cn/")a.textContent="中文";
 });
 const h=document.querySelector(".kc-menu-head h2");if(h)h.textContent="世界目录";
 const sub=document.querySelector(".kc-menu-subtitle");if(sub)sub.textContent="建筑、旅行、阅读、照片与家庭故事";
 const search=document.querySelector(".kc-menu-search label");if(search)search.textContent="搜索目录";
 const input=document.querySelector("[data-kc-menu-search]");if(input)input.placeholder="查找一个主题…";
 const toggle=document.querySelector("[data-kc-menu-toggle]");if(toggle){const t=toggle.querySelector("span:last-child");if(t)t.textContent="目录";}
 const close=document.querySelector("[data-kc-menu-close]");if(close)close.setAttribute("aria-label","关闭目录");
 const flower=document.querySelector(".kc-robo-head strong");if(flower)flower.textContent="KOMAROVA_CORE 花朵向导";
 const footer=document.querySelector(".site-footer .wrapper span:nth-child(2)");if(footer)footer.textContent="公开版本 · "+new Date().getFullYear();
})();