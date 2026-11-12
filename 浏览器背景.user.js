// ==UserScript==
// @name         浏览器背景
// @namespace    明明
// @version      6.9
// @description  浏览器背景
// @author       明明
// @match        *://*/*
// @run-at       document-start
// @exclude      *://chatgpt.com/*
// @exclude      *://*.chatgpt.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_deleteValue
// @updateURL    https://elderberryel.github.io/mingming/%E6%B5%8F%E8%A7%88%E5%99%A8%E8%83%8C%E6%99%AF.user.js
// @downloadURL  https://elderberryel.github.io/mingming/%E6%B5%8F%E8%A7%88%E5%99%A8%E8%83%8C%E6%99%AF.user.js
// ==/UserScript==
(function(){
'use strict';
if(/\/cdn-cgi\//.test(location.pathname))return;
const CF_TITLE_RE=/just a moment|attention required|cloudflare|please wait|checking your browser|verify you are human|one more step|请稍候|请等待|正在验证|验证中|正在进行安全验证|安全检查|人机验证|安全验证/;
const _t0=(document.title||'').toLowerCase();
if(_t0&&CF_TITLE_RE.test(_t0))return;
try{if(typeof window._cf_chl_opt!=='undefined')return;}catch(e){}
const SCRIPT_VERSION=(typeof GM_info!=='undefined'&&GM_info&&GM_info.script&&GM_info.script.version)||'6.9.4';
const CONFIG_VERSION=SCRIPT_VERSION,NODE_ID_VERSION='v89';
const CACHE_AVAILABLE=typeof caches!=='undefined'&&typeof caches.open==='function';
if(!CACHE_AVAILABLE)console.warn('[浏览器背景] 当前环境不支持 CacheStorage，大图片将仅存于 GM 存储，可能影响性能');
const THEME_LABEL={1:'浅字（暗底）',2:'深字（亮底）'},THEME_LABEL_SHORT={1:'浅字',2:'深字'};
const isValidTheme=t=>t===1||t===2;
const KEYS={url:'Vie背景图片',theme:'Vie背景',opacity:'Vie背景透明度',blur:'Vie背景模糊',enabled:'Vie背景启用',floatVisible:'Vie背景悬浮按钮显示',listMode:'Vie背景列表模式',floatPos:'Vie背景悬浮位置',nativeElementBlur:'Vie背景原生弹层模糊',overlayBlur:'Vie背景动态弹层模糊',overlayAlpha:'Vie背景动态弹层透明度',siteList:'Vie背景站点列表',siteConfigMap:'Vie背景站点配置'};
const DEFAULTS={url:'https://im.gurl.eu.org/file/AgACAgEAAxkDAAEBp_1qmih0cKuixFJVVL37VIdQdW95pAACFgxrG95F0EQR6lJDI44cmAEAAwIAA3cAAz0E.jpeg',theme:1,opacity:.5,blur:0,enabled:true,floatVisible:true,listMode:'blacklist',floatPos:{right:10,bottom:90},nativeElementBlur:10,overlayBlur:10,overlayAlpha:.1};
const STYLE_ID='vie-browser-bg-style-'+NODE_ID_VERSION,FLOAT_ID='vie-browser-bg-float-'+NODE_ID_VERSION,NATIVE_BLUR_STYLE_ID='vie-browser-bg-native-blur-style-'+NODE_ID_VERSION;
const CACHE_NAME='vie-browser-bg-images-v1',CACHE_PREFIX='[cache:local]',GM_BACKUP_PREFIX='Vie背景图片备份_',GM_FILENAME_MAP='Vie背景图片文件名映射',MIGRATE_FLAG='Vie背景迁移标记';
const COMPRESS_THRESHOLD=1024000,COMPRESS_TARGET=1024000,MAX_IMAGE_WIDTH=1600,MAX_IMAGE_HEIGHT=2560,MAX_FILE_SIZE=15728640;
const SKELETON_BG='#999999',CONFIG_CACHE_TTL=500;
const CAPTCHA_SELECTORS=['iframe[src*="challenges.cloudflare.com"]','iframe[src*="hcaptcha.com"]','iframe[src*="recaptcha.net"]','iframe[src*="recaptcha"]','.cf-turnstile','.h-captcha','.g-recaptcha'];
const CAPTCHA_CSS_SELECTOR=CAPTCHA_SELECTORS.join(',');
const CAPTCHA_IGNORE_SRC=/recaptcha\/api2\/(aframe|webworker)|recaptcha\/releases\/|recaptcha\/api\.js/;
const SPA_WHITELIST=['pixiv.net','twitter.com','x.com','fanbox.cc'];
const X_DROPDOWN_GUARD='[id^="typeaheadDropdown"],[role="listbox"],[role="menu"],[role="combobox"],[role="dialog"],.search-suggest,.sug-list,.s-sug,[class*="suggest"],[class*="dropdown"],[class*="autocomplete"],[class*="typeahead"],[id*="search-result"],[class*="search-result"]';
const _T='transparent!important';
const FLOAT_BALL_EXEMPT=['#goTopBottom','#tbSettingsBtn','#tbSettingsPanel','.tb-settings-btn','.tb-settings-panel','.btn-close'];
const FLOAT_BALL_EXEMPT_CSS=FLOAT_BALL_EXEMPT.map(s=>`:where(:not(${s})):where(:not(${s} *))`).join('');
const LGGC={bgLight:'255,255,255',bgDark:'28,30,38',border:'rgba(51,51,53,.08)',radius:'12px',overlayRadius:'20px',shadow:'inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),inset -1.5px 1.5px 1px -1px rgba(255,255,255,.9),inset 0 0 3px rgba(15,23,42,.35),0 16px 32px rgba(15,23,42,.14)',blurPx:b=>Math.max(0,Number(b)||0)*0.35,filter:b=>`blur(${(Math.max(0,Number(b)||0)*0.35).toFixed(2)}px) saturate(100%)`};

const InlineStyleRestorer={
_records:new WeakMap(),_targets:new Set(),
set(el,prop,value){
 if(!el||!el.style)return;
 const cur=el.style.getPropertyValue(prop),prio=el.style.getPropertyPriority(prop);
 if(cur===value&&prio==='important')return;
 let rec=InlineStyleRestorer._records.get(el);
 if(!rec){rec=Object.create(null);InlineStyleRestorer._records.set(el,rec);InlineStyleRestorer._targets.add(el);}
 if(!(prop in rec))rec[prop]={value:el.style.getPropertyValue(prop),priority:el.style.getPropertyPriority(prop),lastSet:null};
 rec[prop].lastSet=value;
 el.style.setProperty(prop,value,'important');
},
restoreAll(){
 for(const el of InlineStyleRestorer._targets){
  const rec=InlineStyleRestorer._records.get(el);
  if(!rec)continue;
  for(const prop in rec){
   try{
    const cur=el.style.getPropertyValue(prop),curPrio=el.style.getPropertyPriority(prop),info=rec[prop];
    if(cur!==info.lastSet||curPrio!=='important')continue;
    if(info.value)el.style.setProperty(prop,info.value,info.priority||'');
    else el.style.removeProperty(prop);
   }catch(e){}
  }
  InlineStyleRestorer._records.delete(el);
 }
 InlineStyleRestorer._targets.clear();
}
};
const setImp=(el,prop,value)=>InlineStyleRestorer.set(el,prop,value);

const BG0=`background:${_T};background-color:${_T};background-image:none!important;`;
const SH0='box-shadow:none!important;',BD0=`border-color:${_T};`;
const BF0='backdrop-filter:none!important;-webkit-backdrop-filter:none!important;';
const BD3='border-color:rgba(255,255,255,.3)!important;';
const SIDEBAR0=`[data-slot^="sidebar"]{background:${_T};background-color:${_T};${BF0}${SH0}}`;
const PSEUDO0='content:""!important;position:fixed!important;inset:0!important;z-index:-2147483647!important;pointer-events:none!important;';
const kid=s=>s.split(',').map(x=>x+' *:not(img)').join(',');
const htmlBefore=(bg,bl)=>`html::before{${PSEUDO0}${bg}opacity:1!important;filter:blur(${bl}px)!important;transform:translateZ(0)!important;}`;
const CSSVAR0=['background','card','popover','sidebar','color-background','color-card','color-popover','color-sidebar'].map(v=>`--${v}:${_T};`).join('');
const ROOT_HARDEN=`html:root,html:root body,html:root #root,html:root #app,html:root #__next,html:root #root>div{${BG0}}html:root,html:root .dark,html:root [data-theme]{${CSSVAR0}}${SIDEBAR0}`;
const MOBILE_BAR=`header.mobile-bar,.mobile-bar,[class*="mobile-bar"],.mobile-bar::before,.mobile-bar::after,.mobile-bar .mb-btn,.mobile-bar .mb-name,.mobile-bar .mb-burger,.mobile-bar .mb-theme{${BG0}${SH0}${BD0}${BF0}}.mobile-bar .mb-btn svg,.mobile-bar .mb-name{color:inherit!important;}`;
const BGVAR_SEL='[class*="bg-[rgb(var(--bg-tertiary))]"],[class*="bg-[rgb(var(--bg-secondary))]"],[class*="bg-[rgb(var(--bg-primary))]"]';
const NAV_SEL='#submenu,#menu,#nav,#navbar,#navigation,#topnav,#top-nav,#mainnav,#main-nav,#globalnav,.submenu,.sub-nav,.subnav,.nav-wrap,.nav-container,.main-nav,.top-nav,.global-nav,header nav,nav ul,nav:not([aria-live])';
const NAV_CHILDREN=NAV_SEL.split(',').map(s=>s.trim()+' *').join(',');
const HDR_SEL='[class*="main-layout__head"],[class*="LayoutHeader"],[class*="WebLayoutHeader"],[class*="LayoutHeaderLeft"],[class*="LayoutHeaderRight"]';
const HDR_CHILDREN=HDR_SEL.split(',').map(s=>s.trim()+' *').join(',');
const NAV_CSS=`${NAV_SEL},${NAV_CHILDREN},${HDR_SEL},${HDR_CHILDREN}{background:${_T};background-color:${_T};background-image:none!important;box-shadow:none!important;border-color:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}#submenu li.active,#submenu li.active>a,#menu li.active,#navbar li.active,#navigation li.active,#topnav li.active,#mainnav li.active,#globalnav li.active,.main-nav li.active,.top-nav li.active,.global-nav li.active,.nav-wrap li.active,.nav-container li.active,.sub-nav li.active,.subnav li.active{background:rgba(255,255,255,.14)!important;background-image:none!important;}`;
const VUETIFY_CSS=`
[class*="v-theme--"]{
  --v-theme-surface:0,0,0,0!important;
  --v-theme-surface-variant:0,0,0,0!important;
  --v-theme-surface-bright:0,0,0,0!important;
  --v-theme-surface-light:0,0,0,0!important;
  --v-theme-surface-dark:0,0,0,0!important;
  --v-theme-background:0,0,0,0!important;
}
.v-application,.v-application__wrap,.v-main,.v-container,.v-sheet,.v-card,
.v-toolbar,.v-app-bar,.v-navigation-drawer,.v-footer,.v-bottom-navigation,
.v-list,.v-list-item,.v-list-item__content,.v-list-item-title,
.v-menu,.v-menu__content,.v-overlay__content,.v-dialog,
.v-expansion-panel,.v-expansion-panel-text,.v-expansion-panel-title,
.v-tabs,.v-tab,.v-window,.v-window-item,.v-banner,.v-alert,.v-chip,
.v-table,.v-data-table,.v-data-table__wrapper,
.v-field,.v-input,.v-textarea,.v-select__selection,.v-picker,
.v-avatar,.v-avatar__underlay{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
}
.v-list-item__overlay{background-color:currentColor!important;}
`;
const SLOT_POPUP='[data-slot="select-content"],[data-slot="dropdown-menu-content"],[data-slot="popover-content"],[data-slot="context-menu-content"],[data-slot="menubar-content"],[data-slot="navigation-menu-content"],[data-slot="hover-card-content"],[data-slot="tooltip-content"],[data-slot="combobox-content"],[data-slot="command"],[data-slot="command-list"],[data-slot="select-popup"],[data-slot="menu-popup"],[data-slot="popover-popup"],[data-slot="tooltip-popup"]';
const SLOT_POPUP_CHILD=kid(SLOT_POPUP);
const POPUP_PANEL='[data-slot="select-content"] [data-slot="select-group"],[data-slot="select-content"] [data-slot="select-viewport"],[data-slot="command"] [data-slot="command-list"],[role="listbox"] [role="group"],[role="menu"] [role="group"],[id^="base-ui-"][id$="-list"]';
const POPUP_UNFILTER='[data-slot="select-content"],[data-slot="dropdown-menu-content"],[data-slot="context-menu-content"],[data-slot="menubar-content"],[data-slot="popover-content"],[data-slot="hover-card-content"],[data-slot="tooltip-content"],[data-slot="select-popup"],[data-slot="menu-popup"],[data-slot="popover-popup"],[id^="base-ui-"][id$="-popup"]';
const POPUP_LEAF='[data-slot="select-item"],[data-slot="select-item-text"],[data-slot="dropdown-menu-item"],[data-slot="command-item"],[role="option"],[role="menuitem"]';

const DROP='[id^="typeaheadDropdown"],.search-suggest,.sug-list,.s-sug,[class*="suggest"],[class*="dropdown"]:not([class*="caret"]):not([class*="Caret"]):not([class*="arrow"]):not([class*="Arrow"]),[class*="autocomplete"],[id*="search-result"],[id*="search-results"],[id*="searchResult"],[id*="search_result"],[class*="search-result"],[class*="searchResult"],[class*="search-results"],[role="listbox"],[role="menu"],[id^="base-ui-"][id$="-list"],[id^="base-ui-"][id$="-popup"],'+SLOT_POPUP;
const DROP_CHILD=kid('[id^="typeaheadDropdown"],.search-suggest,.sug-list,.s-sug,[class*="suggest"],[id*="search-result"],[id*="search-results"],[class*="search-result"],[role="listbox"],[role="menu"],[id^="base-ui-"][id$="-list"],[id^="base-ui-"][id$="-popup"],'+SLOT_POPUP);

// ===== LGGC 玻璃片段 =====
const _SF_BASE=
 'border-radius:9999px!important;'
+'-webkit-appearance:none!important;appearance:none!important;'
+'box-sizing:border-box!important;background-image:none!important;'
+'backdrop-filter:blur(16px) saturate(130%)!important;'
+'-webkit-backdrop-filter:blur(16px) saturate(130%)!important;'
+'isolation:isolate!important;transform:translateZ(0)!important;'
+'color:inherit!important;'
+'transition:background-color .2s,border-color .2s,box-shadow .2s!important;';
const _SF_SHADOW=
 'box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),'
+'inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),'
+'inset 0 0 3px rgba(15,23,42,.35),'
+'0 8px 20px rgba(15,23,42,.16)!important;';
const _SF_GRAY=
 'background-color:rgba(255,255,255,.10)!important;'
+'border:1px solid rgba(255,255,255,.30)!important;';
const _SF_GLASS=_SF_BASE+_SF_GRAY+_SF_SHADOW;
const _SF_HOVER=
 'background-color:rgba(255,255,255,.16)!important;'
+'border-color:rgba(255,255,255,.42)!important;';
const _SF_CLEAR=
 'background:transparent!important;background-color:transparent!important;'
+'background-image:none!important;border:0!important;box-shadow:none!important;'
+'backdrop-filter:none!important;-webkit-backdrop-filter:none!important;';
const _SF_PH='color:inherit!important;opacity:.6!important;';
const _sfHov=s=>s.split(',').map(x=>x.trim()+':hover,'+x.trim()+':focus,'+x.trim()+':focus-within').join(',');
const _sfPlc=s=>s.split(',').map(x=>x.trim()+'::placeholder').join(',');
const _sfG=s=>s.split(',').map(x=>x.trim()+':hover').join(',');

// ===== 通用搜索框胶囊玻璃 =====
const SEARCH_PILL_CSS=
 `input[type="search"],input[role="searchbox"],`
+`input[placeholder*="搜索"],input[placeholder*="Search"],input[placeholder*="search"],`
+`input[placeholder*="查询"],input[placeholder*="检索"],input[placeholder*="查一查"],`
+`input[aria-label*="搜索"],input[aria-label*="Search"],input[aria-label*="search"],`
+`input[name="q"],input[name="query"],input[name="keyword"],input[name="wd"],input[name="s"],`
+`input[id="kw"],input[id="word"],input[id="search"],`
+`input[class*="search-input"],input[class*="searchInput"],input[class*="search-box"],input[class*="searchBox"],input[class*="SearchInput"],input[class*="SearchBox"],`
+`[class*="search-bar"] input,[class*="searchbar"] input,[class*="search-field"] input,`
+`[class*="sb-input"] input,[class*="input-wrap"] input{`
+_SF_GLASS+`}`
+`[class*="sb-input-wrap"],[class*="input-wrap"]{${_SF_CLEAR}}`;

const _SF_WRAP_IN='html body .sb-input-wrap>input,html body [class*="sb-input-wrap"]>input';
const _SF_PORTAL='html body input.ant-input#search_portal_input,html body #search_portal_input';
const _SF_URLI='html body #searchForm #urlInput';
const _SF_INPUTS=_SF_WRAP_IN+','+_SF_PORTAL+','+_SF_URLI;
const _SF_CAPS='html body #searchForm #fileInputButton,html body #searchForm .searchCB,html body #searchForm #database-dropdown-button';
const _SF_BTNS='html body .sb-btn,html body button.sb-btn,html body [class*="sb-btn"],html body #searchForm #searchButton';

const SEARCH_GLASS_CSS=
 `html body .sb-input-wrap,html body [class*="sb-input-wrap"]{${_SF_CLEAR}padding:0!important;}`
+`html body #searchForm #fileRowContainer,html body #searchForm #searchRowContainer,html body #searchForm .multi-select-container{`
+`background:transparent!important;background-color:transparent!important;`
+`background-image:none!important;box-shadow:none!important;border-color:transparent!important;}`
+`${_SF_INPUTS}{${_SF_GLASS}padding:0 16px!important;outline:none!important;}`
+`${_SF_URLI}{padding:8px 18px!important;}`
+_sfHov(_SF_INPUTS)+`{${_SF_HOVER}}`
+`${_SF_PORTAL}:hover,${_SF_PORTAL}:focus,${_SF_PORTAL}:focus-within{${_SF_SHADOW}}`
+_sfPlc(_SF_INPUTS)+`{${_SF_PH}}`
+`${_SF_CAPS}{${_SF_GLASS}}`
+_sfG(_SF_CAPS)+`{${_SF_HOVER}}`
+`html body #searchForm .searchCB{padding:5px 12px!important;cursor:pointer!important;}`
+`html body #searchForm #fileInputButton{cursor:pointer!important;}`
+`html body #searchForm #database-dropdown-button{cursor:pointer!important;user-select:none!important;}`
+`html body #searchForm #fileInputButton{position:relative!important;display:inline-flex!important;`
+`align-items:center!important;justify-content:center!important;overflow:hidden!important;}`
+`html body #searchForm #fileInput{position:absolute!important;inset:0!important;width:100%!important;`
+`height:100%!important;margin:0!important;padding:0!important;opacity:0!important;cursor:pointer!important;`
+`background:transparent!important;border:0!important;box-shadow:none!important;`
+`backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}`
+`html body #searchForm #fileInputLabel{position:relative!important;pointer-events:none!important;`
+`background:transparent!important;color:inherit!important;border:0!important;box-shadow:none!important;}`
+`html body #searchForm .searchCB input[type="checkbox"]{background:transparent!important;`
+`background-image:none!important;border:1px solid rgba(255,255,255,.45)!important;`
+`box-shadow:none!important;accent-color:#98DD98!important;margin-right:4px!important;}`
+`html body #searchForm .multi-select-dropdown{`
+`background-color:rgba(28,30,38,.72)!important;background-image:none!important;`
+`backdrop-filter:blur(18px) saturate(140%)!important;`
+`-webkit-backdrop-filter:blur(18px) saturate(140%)!important;`
+`border:1px double rgba(255,255,255,.18)!important;border-radius:18px!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`0 16px 32px rgba(15,23,42,.24)!important;`
+`overflow:hidden!important;isolation:isolate!important;transform:translateZ(0)!important;}`
+`html body #searchForm .multi-select-dropdown-closer{${_SF_CLEAR}}`
+`html body #searchForm .multi-select-dropdown-header{`
+`background:transparent!important;background-image:none!important;`
+`border-bottom:1px solid rgba(255,255,255,.15)!important;border-radius:14px 14px 0 0!important;}`
+`html body #searchForm .multi-select-dropdown-header:hover{background-color:rgba(255,255,255,.10)!important;}`
+`html body #searchForm .multi-select-dropdown label,`
+`html body #searchForm .multi-select-dropdown label>div{`
+`background:transparent!important;background-color:transparent!important;background-image:none!important;`
+`box-shadow:none!important;border-color:transparent!important;border-radius:10px!important;}`
+`html body #searchForm .multi-select-dropdown label:hover,`
+`html body #searchForm .multi-select-dropdown label:hover>div{background-color:rgba(255,255,255,.10)!important;}`
+`${_SF_BTNS}{${_SF_BASE}`
+`background-color:rgba(152,221,152,.22)!important;`
+`border:1px solid rgba(152,221,152,.42)!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`inset 0 0 12px rgba(152,221,152,.20),`
+`0 8px 20px rgba(15,23,42,.16)!important;`
+`cursor:pointer!important;padding:0 22px!important;font-weight:700!important;letter-spacing:.5px!important;}`
+_sfG(_SF_BTNS)+`{background-color:rgba(152,221,152,.34)!important;border-color:rgba(152,221,152,.60)!important;}`
+`html body .sb-btn[data-lucky-checked="1"]{background-color:rgba(152,221,152,.30)!important;border-color:rgba(152,221,152,.55)!important;}`;

const TD_SEARCH_GLASS_CSS=
 `html body .td-search-input{${_SF_CLEAR}padding:0!important;}`
+`html body .td-search-input input,`
+`html body input#td-header-search-mob,`
+`html body input#td-header-search,`
+`html body input[name="s"]{`
+_SF_GLASS+`padding:0 16px!important;outline:none!important;}`
+`html body .td-search-input input:hover,html body .td-search-input input:focus,html body .td-search-input input:focus-within{${_SF_HOVER}}`
+`html body .td-search-input input::placeholder{${_SF_PH}}`;

const CHAT_INPUT_GLASS_CSS =
`html body .chat-input-wrapper-border,`
+`html body .chat-input-wrapper-box-shadow,`
+`html body [class*="chat-input-wrapper-border"],`
+`html body [class*="chat-input-wrapper-box-shadow"]{`
+`display:none!important;`
+`}`
+`html body [class*="chat-input-background"]{`
+`background-color:rgba(255,255,255,.10)!important;`
+`background-image:none!important;`
+`backdrop-filter:blur(16px) saturate(100%)!important;`
+`-webkit-backdrop-filter:blur(16px) saturate(100%)!important;`
+`border:1px solid rgba(255,255,255,.28)!important;`
+`border-radius:50px!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`0 12px 28px rgba(15,23,42,.18)!important;`
+`isolation:isolate!important;`
+`transform:translateZ(0)!important;`
+`}`
+`html body #input-root,`
+`html body #input-root > div,`
+`html body .chat-input-anchor,`
+`html body #chat-input-main,`
+`html body .chat-input-wrapper,`
+`html body .chat-input-container,`
+`html body .chat-input-container > div,`
+`html body #chat-input-top-band,`
+`html body #chat-input-area,`
+`html body .chat-input-tool,`
+`html body #left-tool,`
+`html body .left-tools-wrapper,`
+`html body .left-tool_12WeH,`
+`html body .overword-tip_3QK26,`
+`html body .tools-placeholder-wrapper,`
+`html body .right-tools-wrapper,`
+`html body #right-tool,`
+`html body .right-tool_3we_U,`
+`html body .upload-merge-wrapper_eD9Bq,`
+`html body .tooltip-wrapper_1paL6,`
+`html body .anchor-center_ZAuUP,`
+`html body .tool-item_1e6GD,`
+`html body .chat-voice-input,`
+`html body .chat-input-d-tooltip,`
+`html body .tools-clear-icon,`
+`html body #voice-input-wrapper{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`box-shadow:none!important;`
+`border-color:transparent!important;`
+`backdrop-filter:none!important;`
+`-webkit-backdrop-filter:none!important;`
+`}`
+`html body #chat-textarea,`
+`html body .chat-input-textarea{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`border:0!important;`
+`box-shadow:none!important;`
+`outline:none!important;`
+`color:inherit!important;`
+`resize:none!important;`
+`}`
+`html body #chat-submit-button{`
+`background-color:rgba(255,255,255,.18)!important;`
+`background-image:none!important;`
+`backdrop-filter:blur(8px) saturate(150%)!important;`
+`-webkit-backdrop-filter:blur(8px) saturate(150%)!important;`
+`border:1px solid rgba(255,255,255,.30)!important;`
+`border-radius:9999px!important;`
+`color:inherit!important;`
+`box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.5),`
+`inset -1.2px 1.2px 1px -1px rgba(255,255,255,.4),`
+`0 6px 14px rgba(15,23,42,.16)!important;`
+`}`;

const GOOGLE_SEARCH_GLASS_CSS=
`html body .RNNXgb{`
+`background:rgba(255,255,255,.10)!important;`
+`background-color:rgba(255,255,255,.10)!important;`
+`background-image:none!important;`
+`backdrop-filter:blur(16px) saturate(100%)!important;`
+`-webkit-backdrop-filter:blur(16px) saturate(100%)!important;`
+`border:1px solid rgba(255,255,255,.30)!important;`
+`border-radius:9999px!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`0 8px 20px rgba(15,23,42,.16)!important;`
+`isolation:isolate!important;`
+`transform:translateZ(0)!important;`
+`transition:background-color .2s,border-color .2s!important;`
+`}`
+`html body .RNNXgb:hover,html body .RNNXgb:focus-within{`
+`background:rgba(255,255,255,.16)!important;`
+`background-color:rgba(255,255,255,.16)!important;`
+`border-color:rgba(255,255,255,.42)!important;`
+`}`
+`html body .emcav .RNNXgb,html body .BgPPrc .RNNXgb,html body .sbfc .RNNXgb{`
+`background:rgba(255,255,255,.10)!important;`
+`background-color:rgba(255,255,255,.10)!important;`
+`}`
+`html body .A8SBwf,html body .SDkEP,html body .doljm,`
+`html body .XNfAUb,html body .RyIFgf,html body .a4bIc,`
+`html body .WwJHVc,html body .MGe1Ac,html body .gshNb,html body .gth5fd,`
+`html body .fM33ce,html body .dRYYxd,html body .ywK6Rd,`
+`html body .fzj3ad,html body .etxtjc,html body .UMOYhd,`
+`html body .A7sPV,html body .y1yadf{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`box-shadow:none!important;`
+`border-color:transparent!important;`
+`}`
+`html body textarea.gLFyf,html body .gLFyf,html body .svBvU{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`border:0!important;`
+`box-shadow:none!important;`
+`outline:none!important;`
+`color:inherit!important;`
+`}`
+`html body .plR5qb .bvUkz{`
+`background:rgba(255,255,255,.18)!important;`
+`border:1px solid rgba(255,255,255,.30)!important;`
+`}`
+`html body .aajZCb{`
+`background:rgba(28,30,38,.85)!important;`
+`background-color:rgba(28,30,38,.85)!important;`
+`background-image:none!important;`
+`backdrop-filter:blur(16px) saturate(150%)!important;`
+`-webkit-backdrop-filter:blur(16px) saturate(150%)!important;`
+`border:1px solid rgba(255,255,255,.18)!important;`
+`border-top:0!important;`
+`border-radius:0 0 26px 26px!important;`
+`box-shadow:0 16px 32px rgba(15,23,42,.28)!important;`
+`}`
+`html body .UUbT9{color:inherit!important;}`;

const X_SEARCH_GLASS_CSS=
`html body div:has(> div > div > div[data-testid="SearchBox_Search_Input_label"]){`
+`background:rgba(255,255,255,.10)!important;`
+`background-color:rgba(255,255,255,.10)!important;`
+`background-image:none!important;`
+`backdrop-filter:blur(12px) saturate(130%)!important;`
+`-webkit-backdrop-filter:blur(12px) saturate(100%)!important;`
+`border:1px solid rgba(255,255,255,.30)!important;`
+`border-radius:9999px!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`0 8px 20px rgba(15,23,42,.16)!important;`
+`outline:none!important;`
+`outline-offset:0!important;`
+`isolation:isolate!important;`
+`transform:translateZ(0)!important;`
+`transition:background-color .2s,border-color .2s,box-shadow .2s!important;`
+`}`
+`html body div:has(> div > div > div[data-testid="SearchBox_Search_Input_label"]):hover,`
+`html body div:has(> div > div > div[data-testid="SearchBox_Search_Input_label"]):focus,`
+`html body div:has(> div > div > div[data-testid="SearchBox_Search_Input_label"]):focus-within,`
+`html body div:has(> div > div > div[data-testid="SearchBox_Search_Input_label"]):focus-visible,`
+`html body div:has(> div > div > div[data-testid="SearchBox_Search_Input_label"]):active{`
+`background:rgba(255,255,255,.16)!important;`
+`background-color:rgba(255,255,255,.16)!important;`
+`border:1px solid rgba(255,255,255,.42)!important;`
+`border-color:rgba(255,255,255,.42)!important;`
+`outline:none!important;`
+`outline-offset:0!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`0 8px 20px rgba(15,23,42,.16)!important;`
+`}`
+`html body div:has(> div > div > div[data-testid="SearchBox_Search_Input_label"]) *{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`border:0!important;`
+`border-color:transparent!important;`
+`box-shadow:none!important;`
+`-webkit-box-shadow:none!important;`
+`backdrop-filter:none!important;`
+`-webkit-backdrop-filter:none!important;`
+`outline:none!important;`
+`outline-offset:0!important;`
+`}`
+`html body input[data-testid="SearchBox_Search_Input"]{`
+`outline:none!important;`
+`outline-offset:0!important;`
+`box-shadow:none!important;`
+`-webkit-box-shadow:none!important;`
+`border:0!important;`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`caret-color:currentColor!important;`
+`-webkit-tap-highlight-color:transparent!important;`
+`}`
+`html body input[data-testid="SearchBox_Search_Input"]:hover,`
+`html body input[data-testid="SearchBox_Search_Input"]:focus,`
+`html body input[data-testid="SearchBox_Search_Input"]:focus-visible,`
+`html body input[data-testid="SearchBox_Search_Input"]:active{`
+`outline:none!important;`
+`outline-offset:0!important;`
+`box-shadow:none!important;`
+`-webkit-box-shadow:none!important;`
+`border:0!important;`
+`}`
+`html body div[data-testid="SearchBox_Search_Input_label"]{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`border:0!important;`
+`box-shadow:none!important;`
+`outline:none!important;`
+`}`;

const TAB_GLASS_CSS=
`html body .tab-wrap,html body .tab-bar{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`border:0!important;`
+`box-shadow:none!important;`
+`backdrop-filter:none!important;`
+`-webkit-backdrop-filter:none!important;`
+`}`
+`html body .tab-item{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`border:1px solid transparent!important;`
+`box-shadow:none!important;`
+`backdrop-filter:none!important;`
+`-webkit-backdrop-filter:none!important;`
+`border-radius:9999px!important;`
+`transform:translateZ(0)!important;`
+`transition:background-color .2s,border-color .2s,box-shadow .2s!important;`
+`}`
+`html body .tab-item:hover{`
+`background-color:rgba(255,255,255,.08)!important;`
+`border-color:rgba(255,255,255,.18)!important;`
+`}`
+`html body .tab-item.active,`
+`html body .tab-item.selected,`
+`html body .tab-item[aria-current="page"],`
+`html body .tab-item[aria-selected="true"]{`
+`background:rgba(255,255,255,.10)!important;`
+`background-color:rgba(255,255,255,.10)!important;`
+`background-image:none!important;`
+`backdrop-filter:blur(12px) saturate(130%)!important;`
+`-webkit-backdrop-filter:blur(12px) saturate(130%)!important;`
+`border:1px solid rgba(255,255,255,.30)!important;`
+`border-radius:9999px!important;`
+`box-shadow:${LGGC.shadow}!important;`
+`transform:translateZ(0)!important;`
+`isolation:isolate!important;`
+`}`
+`html body .tab-item.active:hover,`
+`html body .tab-item.selected:hover{`
+`background-color:rgba(255,255,255,.16)!important;`
+`border-color:rgba(255,255,255,.42)!important;`
+`}`
+`html body .tab-item img,`
+`html body .tab-item svg{`
+`background:transparent!important;`
+`background-color:transparent!important;`
+`background-image:none!important;`
+`border:0!important;`
+`box-shadow:none!important;`
+`filter:none!important;`
+`opacity:1!important;`
+`}`;

const ADM_SEARCH_GLASS_CSS=
`html body .adm-search-bar-input-box.adm-search-bar-input-box,`+
`html body .adm-search-bar .adm-search-bar-input-box{`+
`border:0!important;`+
`border-width:0!important;`+
`border-style:none!important;`+
`border-color:transparent!important;`+
`background:rgba(255,255,255,.10)!important;`+
`background-color:rgba(255,255,255,.10)!important;`+
`background-image:none!important;`+
`backdrop-filter:blur(16px) saturate(130%)!important;`+
`-webkit-backdrop-filter:blur(16px) saturate(130%)!important;`+
`border-radius:9999px!important;`+
`box-shadow:`+
`inset 0 0 0 1px rgba(255,255,255,.30),`+
`inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`+
`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`+
`inset 0 0 3px rgba(15,23,42,.35),`+
`0 8px 20px rgba(15,23,42,.16)!important;`+
`outline:0 none transparent!important;`+
`-webkit-focus-ring-color:transparent!important;`+
`overflow:hidden!important;`+
`isolation:isolate!important;`+
`transform:translateZ(0)!important;`+
`padding:6px 16px!important;`+
`box-sizing:border-box!important;`+
`transition:background-color .2s,box-shadow .2s!important;`+
`}`
+`html body .adm-search-bar-input-box.adm-search-bar-input-box:hover,`+
`html body .adm-search-bar-input-box.adm-search-bar-input-box:focus-within,`+
`html body .adm-search-bar-input-box.adm-search-bar-input-box:has(input:focus){`+
`border:0!important;`+
`border-width:0!important;`+
`border-color:transparent!important;`+
`background:rgba(255,255,255,.16)!important;`+
`background-color:rgba(255,255,255,.16)!important;`+
`box-shadow:`+
`inset 0 0 0 1px rgba(255,255,255,.42),`+
`inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`+
`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`+
`inset 0 0 3px rgba(15,23,42,.35),`+
`0 8px 20px rgba(15,23,42,.16)!important;`+
`outline:0 none transparent!important;`+
`-webkit-focus-ring-color:transparent!important;`+
`}`
+`html body .adm-search-bar .adm-input,`+
`html body .adm-search-bar-input,`+
`html body .adm-input.adm-search-bar-input{`+
`background:transparent!important;`+
`background-color:transparent!important;`+
`background-image:none!important;`+
`border:0!important;`+
`box-shadow:none!important;`+
`outline:0 none transparent!important;`+
`-webkit-focus-ring-color:transparent!important;`+
`backdrop-filter:none!important;`+
`-webkit-backdrop-filter:none!important;`+
`}`
+`html body .adm-search-bar .adm-input-element,`+
`html body .adm-input-element.adm-input-element{`+
`background:transparent!important;`+
`background-color:transparent!important;`+
`background-image:none!important;`+
`border:0!important;`+
`border-radius:9999px!important;`+
`box-shadow:none!important;`+
`-webkit-box-shadow:none!important;`+
`outline:0 none transparent!important;`+
`outline-width:0!important;`+
`outline-style:none!important;`+
`outline-offset:0!important;`+
`-webkit-focus-ring-color:transparent!important;`+
`-webkit-appearance:none!important;`+
`appearance:none!important;`+
`-webkit-tap-highlight-color:transparent!important;`+
`caret-color:currentColor!important;`+
`color:inherit!important;`+
`}`
+`html body .adm-search-bar .adm-input-element:focus,`+
`html body .adm-search-bar .adm-input-element:focus-visible,`+
`html body .adm-search-bar .adm-input-element:active,`+
`html body .adm-input-element.adm-input-element:focus,`+
`html body .adm-input-element.adm-input-element:focus-visible{`+
`outline:0 none transparent!important;`+
`outline-width:0!important;`+
`outline-style:none!important;`+
`-webkit-focus-ring-color:transparent!important;`+
`box-shadow:none!important;`+
`-webkit-box-shadow:none!important;`+
`border:0!important;`+
`border-color:transparent!important;`+
`}`
+`html body .adm-search-bar .adm-input-element::placeholder{`+
`color:inherit!important;`+
`opacity:.6!important;`+
`}`
+`html body .adm-input-element[type="search"]::-webkit-search-cancel-button,`+
`html body .adm-input-element[type="search"]::-webkit-search-decoration{`+
`-webkit-appearance:none!important;`+
`appearance:none!important;`+
`display:none!important;`+
`}`;
const SEARCH_FORM_GLASS_CSS =
`html body form.search-form#search-form,
html body form#search-form.search-form,
html body form.search-form{
  display:flex!important;
  flex-direction:row!important;
  flex-wrap:wrap!important;
  align-items:center!important;
  gap:10px!important;
  padding:0!important;
  margin:0!important;
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  border-radius:0!important;
  box-shadow:none!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
  overflow:visible!important;
}
`
+`html body form.search-form > .search-input,
html body form.search-form input#q.search-input,
html body form.search-form input#q{
  flex: 1 1 100%!important;
  width:100%!important;
  min-width:0!important;
  height:44px!important;
  line-height:44px!important;
  box-sizing:border-box!important;
  padding:0 20px!important;
  margin:0!important;
  -webkit-appearance:none!important;
  appearance:none!important;
  background-color:rgba(255,255,255,.10)!important;
  background-image:none!important;
  backdrop-filter:blur(16px) saturate(130%)!important;
  -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
  border:1px solid rgba(255,255,255,.30)!important;
  border-radius:9999px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
             inset 0 0 3px rgba(15,23,42,.35),
             0 8px 20px rgba(15,23,42,.16)!important;
  color:inherit!important;
  outline:none!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  transition:background-color .2s,border-color .2s!important;
}
html body form.search-form > .search-input:hover,
html body form.search-form > .search-input:focus,
html body form.search-form > .search-input:focus-within,
html body form.search-form input#q:hover,
html body form.search-form input#q:focus,
html body form.search-form input#q:focus-visible{
  background-color:rgba(255,255,255,.16)!important;
  border-color:rgba(255,255,255,.42)!important;
  outline:none!important;
}
html body form.search-form > .search-input::placeholder,
html body form.search-form input#q::placeholder{
  color:inherit!important;
  opacity:.6!important;
}
`
+`html body form.search-form .search-form__controls{
  display:flex!important;
  flex-direction:row!important;
  flex-wrap:nowrap!important;
  align-items:center!important;
  justify-content:space-between!important;
  gap:10px!important;
  flex: 1 1 100%!important;
  width:100%!important;
  padding:0!important;
  margin:0!important;
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
  border:0!important;
}
`
+`html body form.search-form .search-form__controls > select,
html body form.search-form .search-form__controls > #order{
  height:39px!important;
  min-height:39px!important;
  box-sizing:border-box!important;
  margin:0!important;
}
html body form.search-form .search-form__controls > select{
  flex: 1 1 auto!important;
}
html body form.search-form .search-form__controls > #order{
  flex: 0 0 39px!important;
  padding:0!important;
}
`;

const XPC='[data-testid="primaryColumn"]',XABB='[data-testid="app-bar-back"]',XNAV='nav[aria-live="polite"][role="navigation"]';
const X_CSS=`${XPC} div:has(${XNAV}),${XPC} div:has(> div > div > ${XNAV}),${XPC} div:has(> ${XABB}),${XPC} div:has(> div > ${XABB}),${XPC} > div:first-child,${XPC} > div:first-child > div,${XPC} > div:first-child > div > div{background-color:${_T};${BF0}}${XPC} .r-1e5uvyk{${BF0}}${XPC} .r-17c3jg3{background-color:${_T};}${XNAV},${XNAV} > div,${XNAV} div[role="tablist"],${XNAV} div[role="presentation"],${XNAV} div[role="tab"]{background-color:${_T};${BF0}}`;

const TIEBA_CSS=`.forum_content,.forum_content .main,#content_wrap,.content_leftList,.j-content-leftList,.thread_list_bottom,.th_footer_bright,.th_footer_l,#frs_list_pager,.pagination-default,.aside,#aside,[id^="pagelet_frs-list"],[id^="pagelet_platform"],[id^="pagelet_live"],[id^="pagelet_frs-aside"],.forum_content .thread_list,.forum_content li,.forum_content .t_con,.pb_content,.left_section,.right_section,.core_title_wrap_bright,.core_title_bg,.j_core_title_bg,.tittle_fill_dom,.p_postlist,.l_post,.l_post_bright,.j_l_post,.d_post_content_main,.d_post_content,.p_content,.core_reply,.core_reply_wrapper,.core_reply_content,.j_lzl_container,.core_reply_tail,.post-tail-wrap,.pb_footer,.p_thread,.thread_theme_5,.thread_theme_7,.l_thread_info,.card_top_wrap,.card_top,.card_title,.card_head,.card_num,.sign_mod_bright,#sign_mod,.region-login,#embedded-login,.region_bright,.app_download_box,.topic_list_box,.topic_list,.item_hd,#tieba-notice,.unordered-list,.tb_rich_poster_container,.tb_rich_poster,.poster_head,.poster_body,.editor_wrapper,.editor_content_wrap,.ueditor_container,.old_style_wrapper,.edui-container,.edui-editor-body,.edui-editor-middle,.edui-body-container,.poster_component,.editor_bottom_panel,.right_section .region_bright,#pb_content,#thread_theme_5,#thread_theme_7,.nav_wrap,.nav_wrap_add_border,#tb_nav,.nav_list,.j_nav_list,.j_tbnav_tab,.content-sec,.left-sec,.right-sec,.r-top-sec,.r-left-sec,.r-right-sec,.left-cont-wraper,#left-cont-wraper,.aggregate_entrance_wrap,.aggregate_entrance_title,.entrance_item,.u-f-t,.f-d-w,#f-d-w,.f-d-item,.f-d-item-content,.directory-wraper,.all-wraper,.all,.more-txt,.center-fixed,.forum_rcmd,#forum_rcmd,.class_title,.hot_icon_wrap,.rcmd_forum_list,.rcmd_forum_item,.rcmd_forum_link,.rcmd_forum_info,.sub_nav_wrap,.sub_nav_list,.nav_bar_fixd,#sub_nav_wrap,#like-tag-nav,#info-section,.new_list,#new_list,.j_feed_li,.n_right,.n_txt,.n_reply,.n_img,.title-tag-wraper,.thread-name-wraper,.list-post-num,.right_wrap,#right_wrap,.notice_item,#notice_item,.notice_list,.notice,.topic_list_hot,.topic_item,.btn_more,.data_loading,.data_error_bar,.lu-home-wrapper,.lu-home-wrapper-seat{${BG0}${SH0}${BD0}}#frs_list_pager .pagination-item,.pagination-default .pagination-item,.pager_theme_4 a,.pager_theme_5 a{${BG0}${BD3}}.j_signbtn,.sign_btn_bright{background:rgba(0,0,0,.25)!important;background-color:rgba(0,0,0,.25)!important;background-image:none!important;${SH0}border:1px solid rgba(255,255,255,.3)!important;border-radius:6px!important;}.j_feed_li{border-bottom:1px solid rgba(255,255,255,.12)!important;}.pass-text-input{background-color:rgba(255,255,255,.9)!important;color:#333!important;}.edui-body-container,#ueditor_replace{background-color:rgba(255,255,255,.08)!important;}`;

const CASHIER_CSS=`[class*="e3-strong-cashier"],[class*="e3-strong-cashier"] *,[class*="mfy_h-popup-module"],[class*="mfy_h-popup-module"] *,[class*="mfy_h-checkbox-module"],[class*="mfy_h-checkbox-module"] *,[class*="mfy_h-button-module"],[class*="mfy_h-button-module"] *{background:transparent!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;}[class*="e3-strong-cashier__card--active"],[class*="e3-strong-cashier__card-item--active"]{outline:1px solid rgba(255,255,255,.35)!important;border-radius:10px!important;}[class*="e3-strong-cashier__h5-method-indicator"]{background:rgba(255,255,255,.15)!important;}[class*="e3-strong-cashier__badge"]{background:linear-gradient(90deg,#ff7a45,#ff4d4f)!important;background-color:transparent!important;}`;

const Utils={
clamp(n,a,b){return Math.min(b,Math.max(a,n));},
getHost(){return location.hostname||'';},
safeJSONParse(s,d){try{return JSON.parse(s);}catch(e){return d;}},
safePos(p){
 const vw=(document.documentElement&&document.documentElement.clientWidth)||innerWidth||360;
 const vh=(document.documentElement&&document.documentElement.clientHeight)||innerHeight||640;
 const r=(p&&Number.isFinite(Number(p.right)))?Number(p.right):10;
 const b=(p&&Number.isFinite(Number(p.bottom)))?Number(p.bottom):90;
 return{right:Utils.clamp(r,0,Math.max(0,vw-46)),bottom:Utils.clamp(b,0,Math.max(0,vh-46))};},
normalizeHost(h){return String(h||'').trim().toLowerCase();},
hostMatch(rule,host){
 rule=Utils.normalizeHost(rule);host=Utils.normalizeHost(host);
 if(!rule||!host)return false;
 if(host===rule||host.endsWith('.'+rule))return true;
 const rP=rule.split('.'),hP=host.split('.');
 if(rP.length===2)return hP.length>=2&&hP.slice(-2).join('.')===rule;
 if(rP.length>2&&hP.length>=rP.length)return hP.slice(-rP.length).join('.')===rule;
 return false;},
getTopDomain(host){
 host=Utils.normalizeHost(host);
 if(!host)return '';
 if(/^\d+\.\d+\.\d+\.\d+$/.test(host))return host;
 const HOSTED=['github.io','gitlab.io','bitbucket.io','gitee.io','netlify.app','vercel.app','pages.dev','glitch.me','repl.co','replit.dev','blogspot.com','wordpress.com','tumblr.com','wixsite.com','squarespace.com','webflow.io','herokuapp.com','firebaseapp.com','web.app','surge.sh','now.sh','onrender.com','railway.app','fly.dev','deno.dev','workers.dev','koyeb.app','fly.io','ngrok.io','ngrok-free.app','trycloudflare.com','pages.github.io'];
 for(const suf of HOSTED){if(host===suf)return host;if(host.endsWith('.'+suf))return host;}
 const p=host.split('.');
 if(p.length<=2)return host;
 const sld=['com','net','org','gov','edu','co','ac','ne','or','go','info','biz','mobi','name','pro','aero','asia','cat','coop','jobs','museum','tel','travel','xxx'];
 if(sld.includes(p[p.length-2])&&p[p.length-1].length<=3)return p.slice(-3).join('.');
 return p.slice(-2).join('.');},
isDataImageUrl(u){return typeof u==='string'&&/^data:image\//i.test(u.trim());},
dataUrlToUint8Array(d){const b=d.split(',')[1];if(!b)return new Uint8Array(0);const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;},
dataUrlToBlob(d){return new Blob([Utils.dataUrlToUint8Array(d)],{type:d.split(',')[0].match(/:(.*?);/)[1]});},
uint8ArrayToDataUrl(u,mime){let b='';const C=0x8000;for(let i=0;i<u.length;i+=C)b+=String.fromCharCode.apply(null,u.subarray(i,i+C));return 'data:'+mime+';base64,'+btoa(b);},
simpleHash(s){let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h|=0;}return Math.abs(h).toString(36);},
guessExt(u){if(Utils.isDataImageUrl(u)){const m=u.match(/^data:image\/(\w+)/);return m?m[1].replace('jpeg','jpg'):'png';}const m=u.match(/\.(\w{3,4})(?:\?|$)/);return m?m[1].toLowerCase():'jpg';},
getExtFromFilename(f){if(!f)return 'jpg';const p=f.split('.');return p.length<2?'jpg':p.pop().toLowerCase().replace('jpeg','jpg');},
toAbsoluteUrl(u){if(!u)return '';if(/^(data|blob|https?):/.test(u))return u;if(u.startsWith('//'))return location.protocol+u;try{return new URL(u,location.href).href;}catch(e){return u;}}
};
const Store={get:(k,d)=>GM_getValue(k,d),set:(k,v)=>GM_setValue(k,v),del(k){try{GM_deleteValue(k);}catch(e){console.warn('[浏览器背景] 删除配置失败',e);}}};
const ImageStore={
_blobUsable:null,
_blobCache:{},
getFilenameMap(){return Utils.safeJSONParse(Store.get(GM_FILENAME_MAP,'{}'),{});},
setFilenameMap(m){Store.set(GM_FILENAME_MAP,JSON.stringify(m));},
saveOriginalFilename(k,f){if(!k||!f)return;const m=ImageStore.getFilenameMap();m[k]=f;ImageStore.setFilenameMap(m);},
getOriginalFilename(k){if(!k)return null;return ImageStore.getFilenameMap()[k]||null;},
deleteFilenameRecord(k){if(!k)return;const m=ImageStore.getFilenameMap();delete m[k];ImageStore.setFilenameMap(m);},
generateCacheKey(){return `img_${Date.now()}_${Math.random().toString(36).substring(2,8)}`;},
isCacheKey(u){return typeof u==='string'&&u.startsWith(CACHE_PREFIX);},
extractCacheKey(u){return ImageStore.isCacheKey(u)?u.replace(CACHE_PREFIX,''):null;},
buildCacheKeyUrl(k){return CACHE_PREFIX+k;},
revokeBlob(key){
 if(!key)return;
 const u=ImageStore._blobCache[key];
 if(u){try{URL.revokeObjectURL(u);}catch(e){}delete ImageStore._blobCache[key];}},
saveGMBackup(k,d){try{Store.set(GM_BACKUP_PREFIX+k,d);}catch(e){console.warn('[浏览器背景] 备份图片到 GM 失败',e);}},
async _put(key,dataUrl){if(!CACHE_AVAILABLE)return;try{const c=await caches.open(CACHE_NAME),b=Utils.dataUrlToBlob(dataUrl);await c.put(new Request('/'+key),new Response(b,{headers:{'Content-Type':b.type||'image/jpeg'}}));}catch(e){console.warn('[浏览器背景] 写入缓存失败',e);}},
async _exists(key){
 if(!CACHE_AVAILABLE)return false;
 try{
  const c=await caches.open(CACHE_NAME);
  const r=await c.match(new Request('/'+key));
  return !!r;
 }catch(e){return false;}
},
async store(dataUrl,key,origName){
 const ck=key||ImageStore.generateCacheKey();
 let cacheOk=false,gmOk=false;
 try{
  await ImageStore._put(ck,dataUrl);
  cacheOk=await ImageStore._exists(ck);
 }catch(e){console.warn('[浏览器背景] 图片写入缓存失败',e);}
 try{
  Store.set(GM_BACKUP_PREFIX+ck,dataUrl);
  gmOk=true;
 }catch(e){console.warn('[浏览器背景] 图片备份到 GM 失败',e);}
 if(!cacheOk&&!gmOk)return null;
 if(origName)ImageStore.saveOriginalFilename(ck,origName);
 return ck;},
async get(key){ if(CACHE_AVAILABLE&&ImageStore._blobUsable!==false){
  try{
   const c=await caches.open(CACHE_NAME);
   const r=await c.match(new Request('/'+key));
   if(r){
    const cached=ImageStore._blobCache[key];
    if(cached)return cached;
    const blobUrl=URL.createObjectURL(await r.blob());
    const ok=await new Promise(resolve=>{
     const img=new Image();
     const t=setTimeout(()=>resolve(false),4000);
     img.onload=()=>{clearTimeout(t);resolve(true);};
     img.onerror=()=>{clearTimeout(t);resolve(false);};
     img.src=blobUrl;
    });
    if(ok){
     ImageStore._blobUsable=true;
     ImageStore._blobCache[key]=blobUrl;
     return blobUrl;
    }
    ImageStore._blobUsable=false;
    try{URL.revokeObjectURL(blobUrl);}catch(e){}
   }
  }catch(e){console.warn('[浏览器背景] 读取缓存图片失败',e);}
 }
 const b=Store.get(GM_BACKUP_PREFIX+key,'');
 if(b&&b.startsWith('data:image/'))return b;
 return null;},
async readBytes(key){
 let bytes=null;
 if(CACHE_AVAILABLE){try{const c=await caches.open(CACHE_NAME),r=await c.match(new Request('/'+key));if(r)bytes=new Uint8Array(await r.arrayBuffer());}catch(e){console.warn('[浏览器背景] 读取缓存字节失败',e);}}
 if(!bytes){const b=Store.get(GM_BACKUP_PREFIX+key,'');if(b&&b.startsWith('data:image/'))bytes=Utils.dataUrlToUint8Array(b);}
 return bytes;},
async remove(key){
 ImageStore.revokeBlob(key);
 if(CACHE_AVAILABLE){try{await caches.open(CACHE_NAME).then(c=>c.delete(new Request('/'+key)));}catch(e){console.warn('[浏览器背景] 删除缓存失败',e);}}
 Store.del(GM_BACKUP_PREFIX+key);ImageStore.deleteFilenameRecord(key);}
};

const Config={
_cache:null,_cacheTime:0,
invalidate(){Config._cache=null;Config._cacheTime=0;},
getList(){return Utils.safeJSONParse(Store.get(KEYS.siteList,'[]'),[]);},
setList(a){Store.set(KEYS.siteList,JSON.stringify(a));Config.invalidate();},
inSiteList(host){const td=Utils.getTopDomain(host);if(!td)return false;return Config.getList().some(i=>Utils.getTopDomain(i)===td||Utils.hostMatch(i,host));},
getSiteMap(){return Utils.safeJSONParse(Store.get(KEYS.siteConfigMap,'{}'),{});},
setSiteMap(m){Store.set(KEYS.siteConfigMap,JSON.stringify(m));Config.invalidate();},
getSite(h){return Config.getSiteMap()[h]||null;},
setSite(h,c){const m=Config.getSiteMap();m[h]=c;Config.setSiteMap(m);},
removeSite(h){const m=Config.getSiteMap();delete m[h];Config.setSiteMap(m);},
getGlobal(){return{
 url:Store.get(KEYS.url,DEFAULTS.url),
 theme:Number(Store.get(KEYS.theme,DEFAULTS.theme)),
 opacity:Utils.clamp(Number(Store.get(KEYS.opacity,DEFAULTS.opacity)),.1,1),
 blur:Utils.clamp(Number(Store.get(KEYS.blur,DEFAULTS.blur)),0,50),
 enabled:Store.get(KEYS.enabled,DEFAULTS.enabled),
 floatVisible:Store.get(KEYS.floatVisible,DEFAULTS.floatVisible),
 listMode:Store.get(KEYS.listMode,DEFAULTS.listMode),
 floatPos:Utils.safeJSONParse(Store.get(KEYS.floatPos,JSON.stringify(DEFAULTS.floatPos)),DEFAULTS.floatPos),
 nativeElementBlur:Utils.clamp(Number(Store.get(KEYS.nativeElementBlur,DEFAULTS.nativeElementBlur)),0,20),
 overlayBlur:Utils.clamp(Number(Store.get(KEYS.overlayBlur,DEFAULTS.overlayBlur)),0,40),
 overlayAlpha:Utils.clamp(Number(Store.get(KEYS.overlayAlpha,DEFAULTS.overlayAlpha)),0,.8)};},
shouldApply(host,g){
 if(!g.enabled)return false;
 const s=Config.getSite(host);
 if(s&&s.enabled===false)return false;
 if(s&&s.enabled===true)return true;
 if(g.listMode==='whitelist')return Config.inSiteList(host);
 return !Config.inSiteList(host);},
merge(host){
 const now=Date.now();
 if(Config._cache&&Config._cache._host===host&&(now-Config._cacheTime)<CONFIG_CACHE_TTL)return Config._cache;
 const g=Config.getGlobal(),s=Config.getSite(host);
 const r={
  url:s&&typeof s.url==='string'?s.url:g.url,
  theme:s&&isValidTheme(s.theme)?s.theme:g.theme,
  opacity:s&&typeof s.opacity==='number'?Utils.clamp(s.opacity,.1,1):g.opacity,
  blur:s&&typeof s.blur==='number'?Utils.clamp(s.blur,0,50):g.blur,
  enabled:Config.shouldApply(host,g),
  floatVisible:g.floatVisible,listMode:g.listMode,floatPos:g.floatPos,
  nativeElementBlur:s&&typeof s.nativeElementBlur==='number'?Utils.clamp(s.nativeElementBlur,0,20):g.nativeElementBlur,
  overlayBlur:s&&typeof s.overlayBlur==='number'?Utils.clamp(s.overlayBlur,0,40):g.overlayBlur,
  overlayAlpha:s&&typeof s.overlayAlpha==='number'?Utils.clamp(s.overlayAlpha,0,.8):g.overlayAlpha,
  _host:host};
 Config._cache=r;Config._cacheTime=now;return r;},
getEffectiveOverlayValues(){
 const c=Config.merge(Utils.getHost());
 return{blur:LivePreview.overlayBlur!==null?LivePreview.overlayBlur:c.overlayBlur,alpha:LivePreview.overlayAlpha!==null?LivePreview.overlayAlpha:c.overlayAlpha};},
setGlobalValue(k,v){Config.invalidate();Store.set(k,v);StyleManager.applyAgain();},
updateCurrentSite(p){Config.invalidate();const h=Utils.getHost();Config.setSite(h,Object.assign({},Config.getSite(h)||{},p));StyleManager.applyAgain();},
toggleCurrentSiteInList(){
 const host=Utils.getHost();if(!host)return;
 const td=Utils.getTopDomain(host);let list=Config.getList();
 const sc=Config.getSite(host);if(sc&&'enabled' in sc){delete sc.enabled;Config.setSite(host,sc);}
 const tc=Config.getSite(td);if(tc&&'enabled' in tc){delete tc.enabled;Config.setSite(td,tc);}
 const i=list.findIndex(x=>Utils.getTopDomain(x)===td||Utils.hostMatch(x,host));
 const white=Config.getGlobal().listMode==='whitelist',modeText=white?'白名单':'黑名单';
 if(i>-1){list.splice(i,1);alert(`✅ 已从站点列表移除：${td}\n\n当前模式：${modeText}\n当前状态：${white?'未命中，背景已关闭':'未命中，背景已开启'}`);}
 else{list.push(td);alert(`✅ 已加入站点列表：${td}\n\n当前模式：${modeText}\n当前状态：${white?'已命中，背景已开启':'已命中，背景已关闭'}`);}
 Config.setList(list);StyleManager.applyAgain();}
};

const LivePreview={
overlayBlur:null,overlayAlpha:null,config:null,
clear(){LivePreview.overlayBlur=null;LivePreview.overlayAlpha=null;LivePreview.config=null;}
};

const BackgroundImage={
url:null,cacheKey:null,ready:false,_readyCallbacks:[],_seq:0,
setUrl(u){BackgroundImage.url=u||null;},
onReady(cb){if(BackgroundImage.ready){cb();return;}BackgroundImage._readyCallbacks.push(cb);},
notifyReady(){BackgroundImage.ready=true;BackgroundImage._readyCallbacks.forEach(cb=>{try{cb();}catch(e){}});BackgroundImage._readyCallbacks=[];},
async preload(){
 const seq=++BackgroundImage._seq;
 const cfg=Config.merge(Utils.getHost());
 if(!cfg.enabled){
  if(seq!==BackgroundImage._seq)return;
  BackgroundImage.ready=true;BackgroundImage.cacheKey=null;BackgroundImage.setUrl(null);BackgroundImage.notifyReady();return;}
 if(ImageStore.isCacheKey(cfg.url)){
  const key=ImageStore.extractCacheKey(cfg.url);
  if(key===BackgroundImage.cacheKey&&BackgroundImage.url){
   if(seq!==BackgroundImage._seq)return;
   BackgroundImage.ready=true;BackgroundImage.notifyReady();return;}
  if(BackgroundImage.cacheKey&&BackgroundImage.cacheKey!==key)ImageStore.revokeBlob(BackgroundImage.cacheKey);
  const u=await ImageStore.get(key);
  if(seq!==BackgroundImage._seq)return;
  BackgroundImage.cacheKey=key;BackgroundImage.setUrl(u||null);
 }else if(Utils.isDataImageUrl(cfg.url)){
  if(seq!==BackgroundImage._seq)return;
  BackgroundImage.cacheKey=null;BackgroundImage.setUrl(cfg.url);
  if(!Store.get(MIGRATE_FLAG,false)){
   try{
    const ck=await ImageStore.store(cfg.url,null,'migrated_image.jpg');
    if(ck){
     const h=Utils.getHost(),nu=ImageStore.buildCacheKeyUrl(ck);
     const sc=Config.getSite(h);
     if(sc&&sc.url===cfg.url)Config.setSite(h,Object.assign({},sc,{url:nu}));
     else Store.set(KEYS.url,nu);
     Config.invalidate();
    }else{
     Store.set(MIGRATE_FLAG,true);
     console.warn('[浏览器背景] 图片迁移失败，保留原始 data URL（已标记避免重复尝试）');
    }
   }catch(e){
    Store.set(MIGRATE_FLAG,true);
    console.warn('[浏览器背景] 图片迁移异常，保留原始 data URL',e);
   }
  }
 }else{BackgroundImage.cacheKey=null;BackgroundImage.setUrl(cfg.url);}
 if(seq!==BackgroundImage._seq)return;
 BackgroundImage.ready=true;BackgroundImage.notifyReady();}
};

const StyleBuilder={
background(cfg,finalUrl){
 const dm=Utils.clamp(1-cfg.opacity,0,.9),img=finalUrl||'';
 const bgCss=img
  ?htmlBefore(`background-color:${SKELETON_BG}!important;background-image:linear-gradient(rgba(0,0,0,${dm}),rgba(0,0,0,${dm})),url("${img}")!important;background-repeat:no-repeat!important;background-position:center!important;background-size:100% 100%,cover!important;`,cfg.blur)
  :htmlBefore(`background:${SKELETON_BG}!important;background-image:none!important;`,cfg.blur);

 return `html,body{${BG0}}#bgCanvas{display:none!important;}${bgCss}body::before{${PSEUDO0.replace('-2147483647','-2147483646')}background:${_T};}`

 +`*:not(img):not(svg):not(video):not(canvas):not(pre):not(code):not(kbd):not(samp):not(mark):not(ins):not(del):not(.translate-ui):not(.translate-ui *):not(.cf-turnstile):not(.h-captcha):not(.g-recaptcha):not(input):not(select):not(textarea):not([id^="typeaheadDropdown"]):not(.search-suggest):not(.sug-list):not(.s-sug):not([class*="suggest"]):not([class*="dropdown"]):not([class*="autocomplete"]):not([class*="highlight"]):not([class*="Highlight"]):not([class*="badge"]):not([class*="Badge"]):not([id*="search-result"]):not([id*="search-results"]):not([class*="search-result"]):not([role="listbox"]):not([role="menu"])${FLOAT_BALL_EXEMPT_CSS}{background-color:${_T};}`
 +`#container,#header,#logo,#wrapper,#page,#main,.container,.wrapper,header,footer,nav,.navbar,.top-bar,.row1,.header,.logo,#top,.top,#site-header,.site-header{${BG0}${SH0}${BD0}}`
 +`#header::before,#header::after,#top::before,#top::after,#topbar::before,#topbar::after,#top-bar::before,#top-bar::after,#topBar::before,#topBar::after,#mobile-topbar::before,#mobile-topbar::after,#mobileTopbar::before,#mobileTopbar::after,#mobile-header::before,#mobile-header::after,#mobile-nav::before,#mobile-nav::after,#mobile-bar::before,#mobile-bar::after,#navbar::before,#navbar::after,#nav-bar::before,#nav-bar::after,#masthead::before,#masthead::after,#site-header::before,#site-header::after,#page-header::before,#page-header::after,#app-bar::before,#app-bar::after,#toolbar::before,#toolbar::after,header::before,header::after,nav::before,nav::after{${BG0}${SH0}${BF0}}`
 +`#additional-info,.user-content,#script-info,.width-constraint,#install-area,.good-bad,.discussion-list,article,.post-body,.entry-content,.markdown-body,.topic-body,.post-content,#readme,.Box-body{${BG0}${SH0}${BD0}--bg-color:${_T};--color-canvas-default:${_T};}`
 +`.ippure-wrapper,.ippure-container{${BG0}${SH0}${BD0}}`
 +`.translate-ui .tu-btn{background:#1e1e2f!important;}.translate-ui .tu-btn.active{background:#1f5a3a!important;}.translate-ui .tu-panel{background:rgba(20,22,27,.96)!important;}`
 +`${CAPTCHA_CSS_SELECTOR},${CAPTCHA_SELECTORS.map(s=>s+' *').join(',')}{background-color:initial!important;background:initial!important;${BF0}filter:none!important;opacity:1!important;pointer-events:auto!important;mix-blend-mode:normal!important;}`
 +`:root{--color-canvas-default:${_T};--color-canvas-subtle:${_T};--color-canvas-inset:${_T};--color-page-header-bg:${_T};--color-header-bg:rgba(0,0,0,.18)!important;}`
 +`[class*="bg"],[class*="Bg"],[class*="color-bg"],[class*="ColorBg"],[class*="bgColor"],.Box,.Box-body,.Box-header,.file-navigation,.repository-content,.AppHeader,.Layout-sidebar,.Layout-main,.UnderlineNav,.BorderGrid,.flash,.modal,.modal-dialog,.modal-body,.drawer,.drawer-body,.diff-table,.diff-header,.blob-code,.blob-num,.file,.file-header,.commit,.timeline-comment,.review-comment,.inline-comment-form,.select-menu,.dropdown,.Popover,.overlay,.signed-commit,.blankslate,.paginate-container,.pagination,.State,.Label,.Counter,.TimelineItem,.commit-ref,.sha,.IssueLabel{${BG0}${SH0}${BD0}}`
 +`td,th,thead,tbody,tfoot,.rounded-top-2,.rounded-bottom-2,.rounded-2{${BG0}}`
 +`.GlobalNav,.UnderlineNav,.LocalNavigation,[class*="UnderlineNav"],[class*="GlobalNav"]{${BF0}}`;},
skeleton(cfg){return `html,body{${BG0}}`+htmlBefore(`background:${SKELETON_BG}!important;`,cfg.blur)+ROOT_HARDEN;},
theme(t){const L=t===1;return `input:not(.translate-ui input),div,${L?'font,':''}h1,h2,h3,h4,h5,h6,p,li,span:not(.tu-bi),label,strong,em{color:${L?'#ddd':'#222'}!important;}a:not([style]){color:#98DD98!important;}textarea,pre,code{color:${L?'#fff':'#000'}!important;}`;},
// ===== 原生 <select> 下拉框：LGGC 玻璃胶囊 + SVG 倒三角箭头 =====
selectGlass(theme){
 const dark=theme!==2;
 const arrowColor=dark?'ffffff':'222222';
 const optBg=dark?'rgba(28,30,38,.92)':'rgba(255,255,255,.92)';
 const optFg=dark?'#f0f0f0':'#222';
 const SEL='html body select:not([multiple]):not([size]):not(.translate-ui select)';
 return `${SEL}{`
 +`-webkit-appearance:none!important;-moz-appearance:none!important;appearance:none!important;`
 +`background-color:rgba(255,255,255,.10)!important;`
 +`background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path fill='%23${arrowColor}' d='M6 8L0 0h12z'/></svg>")!important;`
 +`background-repeat:no-repeat!important;`
 +`background-position:right 12px center!important;`
 +`background-size:10px 7px!important;`
 +`backdrop-filter:blur(16px) saturate(130%)!important;`
 +`-webkit-backdrop-filter:blur(16px) saturate(130%)!important;`
 +`border:1px solid rgba(255,255,255,.30)!important;`
 +`border-radius:9999px!important;`
 +`box-shadow:${LGGC.shadow}!important;`
 +`color:inherit!important;`
 +`padding-left:16px!important;`
 +`padding-right:32px!important;`
 +`cursor:pointer!important;`
 +`isolation:isolate!important;`
 +`transform:translateZ(0)!important;`
 +`transition:background-color .2s,border-color .2s!important;`
 +`outline:none!important;`
 +`box-sizing:border-box!important;`
 +`}`
 +`${SEL}:hover,${SEL}:focus,${SEL}:focus-visible{`
 +`background-color:rgba(255,255,255,.16)!important;`
 +`border-color:rgba(255,255,255,.42)!important;`
 +`}`
 +`${SEL} option{`
 +`background-color:${optBg}!important;`
 +`color:${optFg}!important;`
 +`}`;
},
nativeBlur(b,theme){
 if(b<=0)return '';
 const dark=theme===1,GF=LGGC.filter(b);
 const glassBg=dark?`rgba(${LGGC.bgDark},.24)`:`rgba(${LGGC.bgLight},.08)`;
 const bord=LGGC.border;
 const bordInput=dark?'rgba(255,255,255,.18)':'rgba(255,255,255,.55)';
 const hov=dark?'rgba(255,255,255,.12)':'rgba(0,0,0,.08)';
 const GS=LGGC.shadow;
 const BFG=`backdrop-filter:${GF}!important;-webkit-backdrop-filter:${GF}!important;`;
 const GLASS=`${BFG}background-color:${glassBg}!important;border:1px double ${bord}!important;box-shadow:${GS}!important;border-radius:${LGGC.overlayRadius}!important;transform:translateZ(0)!important;isolation:isolate!important;overflow:hidden!important;`;
 return `.modal,.dialog,.popup,.dropdown,.menu,.popover,.tooltip,[role="dialog"],[role="menu"],[role="tooltip"],[role="listbox"],[role="grid"],.layer,.fancybox,.swal-modal,.ant-modal,.el-dialog,.el-popper,.notification,.Toastify__toast-container,.position-fixed,.z-50{${BFG}box-shadow:${GS}!important;}`
 +`${DROP}{${GLASS}}`
 +`${DROP_CHILD}{background-color:${_T};${SH0}}`
 +`${POPUP_UNFILTER}{filter:none!important;}`
 +`${POPUP_PANEL}{${BFG}background-color:${glassBg}!important;border:1px double ${bord}!important;border-radius:${LGGC.overlayRadius}!important;box-shadow:${GS}!important;isolation:isolate!important;}`
 +`${POPUP_LEAF}{background-color:${_T};${SH0}}`
 +`input:not(.translate-ui input),textarea,select,[type="text"],[type="search"],[type="email"],[type="password"],[type="url"],[type="number"],[contenteditable="true"]{${BG0}${BF0}${SH0}border-color:${bordInput}!important;}`
 +`button:hover,[role="option"]:hover,div[class*="suggest"] li:hover,div[class*="suggest"] div:hover,[id*="search-result"] .search-result:hover,[id*="search-result"] a:hover{background-color:${hov}!important;}`
 +`details-menu[role="menu"]{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}`
+`.suggestion,.suggestion_list{`
+`background-color:rgba(255,255,255,.10)!important;`
+`background-image:none!important;`
+`backdrop-filter:blur(16px) saturate(130%)!important;`
+`-webkit-backdrop-filter:blur(16px) saturate(130%)!important;`
+`border:1px solid rgba(255,255,255,.30)!important;`
+`border-radius:20px!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`0 16px 32px rgba(15,23,42,.16)!important;`
+`overflow:hidden!important;isolation:isolate!important;transform:translateZ(0)!important;`
+`}`
+`.suggestion_list,.suggestion_list li,.suggestion_list li *{`
+`background:transparent!important;background-color:transparent!important;`
+`background-image:none!important;box-shadow:none!important;border-color:transparent!important;`
+`}`
+`.suggestion_list li:hover,.suggestion_list li:hover .operation_item{`
+`background-color:rgba(255,255,255,.12)!important;`
+`}`
 +SIDEBAR0;},
buildAll(cfg,finalUrl){
 let css=StyleBuilder.background(cfg,finalUrl)+StyleBuilder.theme(cfg.theme)
+`.search_ipt_wr{${BF0}background:${_T};}`
+`input.search_ipt,html body input.search_ipt{`
+`border-radius:9999px!important;`
+`-webkit-appearance:none!important;appearance:none!important;`
+`box-sizing:border-box!important;`
+`backdrop-filter:blur(16px) saturate(130%)!important;`
+`-webkit-backdrop-filter:blur(16px) saturate(130%)!important;`
+`background-color:rgba(255,255,255,.10)!important;`
+`background-image:none!important;`
+`border:1px solid rgba(255,255,255,.30)!important;`
+`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
+`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),`
+`inset 0 0 3px rgba(15,23,42,.35),`
+`0 8px 20px rgba(15,23,42,.16)!important;`
+`isolation:isolate!important;transform:translateZ(0)!important;`
+`color:inherit!important;padding:0 16px!important;outline:none!important;`
+`}`
+`input.search_ipt:hover,input.search_ipt:focus,input.search_ipt:focus-within{`
+`background-color:rgba(255,255,255,.16)!important;`
+`border-color:rgba(255,255,255,.42)!important;`
+`}`
+`input.search_ipt::placeholder{color:inherit!important;opacity:.6!important;}`
+`html body .search_btn,html body .search_btn_wrap .search_btn{`
+`background-color:rgba(255,255,255,.14)!important;`
+`background-image:none!important;`
+`border:1px solid rgba(255,255,255,.28)!important;`
+`border-radius:9999px!important;`
+`color:inherit!important;`
+`box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.5),`
+`inset -1.2px 1.2px 1px -1px rgba(255,255,255,.4),`
+`0 6px 14px rgba(15,23,42,.16)!important;`
+`transition:background-color .2s,border-color .2s!important;`
+`}`
+`html body .search_btn:hover{background-color:rgba(255,255,255,.26)!important;}`

+`input:not(.translate-ui input),textarea,select,[contenteditable="true"]{${BG0}${BF0}${SH0}outline:none!important;-webkit-appearance:none!important;appearance:none!important;}`

+`input:not(.translate-ui input):focus,input:not(.translate-ui input):focus-visible,textarea:focus,textarea:focus-visible,select:focus,[contenteditable="true"]:focus{outline:none!important;outline-offset:0!important;}`

+`input[type="search"]::-webkit-search-decoration,input[type="search"]::-webkit-search-cancel-button,input[type="search"]::-webkit-search-results-button,input[type="search"]::-webkit-search-results-decoration{-webkit-appearance:none!important;appearance:none!important;}`
+SEARCH_PILL_CSS
+SEARCH_GLASS_CSS
+TD_SEARCH_GLASS_CSS
+CHAT_INPUT_GLASS_CSS
+TAB_GLASS_CSS
+SEARCH_FORM_GLASS_CSS
+StyleBuilder.selectGlass(cfg.theme)
 +`nav.segmented-control.shadow-sm,nav.apple-navbar,nav.apple-navbar .container-fluid{${BG0}${SH0}${BF0}}`
 +`.ant-menu.ant-menu-horizontal,.ant-menu-root.ant-menu-horizontal,ul.ant-menu.ant-menu-horizontal,.ant-menu-horizontal>.ant-menu-item,.ant-menu-horizontal>.ant-menu-submenu,.ant-menu-horizontal .ant-menu-submenu-title,.ant-btn.ant-btn-default,.ant-btn-variant-outlined,button.ant-btn{${BG0}${SH0}${BD3}}`
 +`:root,${BGVAR_SEL},[class*="bg-[rgb(var(--bg-"]{--bg-tertiary:${_T};--bg-secondary:${_T};--bg-primary:${_T};${BG0}${SH0}}`
 +`${BGVAR_SEL}{${BD3}}`
 +`.btn-close{box-sizing:content-box!important;width:1em!important;height:1em!important;padding:.25em!important;background:transparent url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23000'%3e%3cpath d='M.293.293a1 1 0 0 1 1.414 0L8 6.586 14.293.293a1 1 0 1 1 1.414 1.414L9.414 8l6.293 6.293a1 1 0 0 1-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 0 1-1.414-1.414L6.586 8 .293 1.707a1 1 0 0 1 0-1.414z'/%3e%3c/svg%3e") center/1em auto no-repeat!important;border:0!important;border-radius:.375rem!important;opacity:.7!important;}`
 +`.btn-close-white{filter:invert(1) grayscale(100%) brightness(200%)!important;}`
 +MOBILE_BAR;
css+=`.mfy-antd,.app,.layout-dom,[class*="main-layout"],[class*="LayoutHeader"],[class*="frontendLayoutHeader"],[class*="site-layout"],[class*="siteLayout"],[class*="homeClass"],[class*="home-body"],[class*="home-content"],[class*="home-content"] *,main,[class*="content"],[class*="layout"],[class*="Layout"],[class*="withSideMenu"],[class*="SideMenu"],[class*="sideMenu"]{background:transparent!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important;}`;
css+=`.ant-table,.ant-table-wrapper,.ant-table-container,.ant-table-body,.ant-table-content,table,thead,tbody,tr,td,th,[class*="table-module"],[class*="file-table"]{background:transparent!important;background-color:transparent!important;background-image:none!important;}`;
css+=`html[data-theme],body.mfy-antd,[data-theme="light"],[data-theme="dark"]{--ant-color-bg-container:transparent!important;--ant-color-bg-layout:transparent!important;--ant-color-bg-elevated:transparent!important;--color-bg-container:transparent!important;--color-bg-layout:transparent!important;}`;
css+=NAV_CSS;
css+=VUETIFY_CSS;
 if(SiteAdapters.isGoogleSite())css+=GOOGLE_SEARCH_GLASS_CSS;
if(SiteAdapters.isXSite()){
  css+=X_CSS+X_SEARCH_GLASS_CSS;
  css+=`
  img,video,canvas,picture,
  [data-testid="tweetPhoto"],
  [data-testid="tweetPhoto"] img,
  [data-testid="card.layoutLarge.media"],
  [data-testid="card.layoutSmall.media"],
  [data-testid="previewInterstitial"],
  [aria-label="Image"]{
    opacity:1!important;
    filter:none!important;
    mix-blend-mode:normal!important;
    background-color:revert-layer!important;
    background-image:revert-layer!important;
    backdrop-filter:none!important;
    -webkit-backdrop-filter:none!important;
  }`;
}
 if(SiteAdapters.isTiebaSite())css+=TIEBA_CSS;
 if(SiteAdapters.is123PanSite()){
   const ov=Config.getEffectiveOverlayValues();
   css+=CASHIER_CSS;
   css+=SiteAdapters.pan123OverlayCSS(ov.blur,ov.alpha);
 }
 if(SiteAdapters.isSymblSite())css+=SiteAdapters.symblCSS();
 if(/(^|\.)github\.com$/.test(Utils.getHost())){
   css+=`details-menu[role="menu"]{`
     +`background:transparent!important;`
     +`background-color:transparent!important;`
     +`backdrop-filter:none!important;`
     +`-webkit-backdrop-filter:none!important;`
     +`box-shadow:none!important;`
     +`border:0!important;`
     +`overflow:visible!important;`
     +`}`
     +`details-menu[role="menu"] .SelectMenu-modal{`
     +`background:rgba(28,30,38,.88)!important;`
     +`background-color:rgba(28,30,38,.88)!important;`
     +`backdrop-filter:blur(16px) saturate(150%)!important;`
     +`-webkit-backdrop-filter:blur(16px) saturate(150%)!important;`
     +`border:1px double rgba(255,255,255,.18)!important;`
     +`border-radius:16px!important;`
     +`box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),`
     +`inset -1.5px 1.5px 1px -1px rgba(255,255,255,.9),`
     +`inset 0 0 3px rgba(15,23,42,.35),`
     +`0 16px 32px rgba(15,23,42,.14)!important;`
     +`overflow:hidden!important;`
     +`isolation:isolate!important;`
     +`transform:translateZ(0)!important;`
     +`}`
     +`details-menu[role="menu"] .SelectMenu-header{`
     +`background:transparent!important;`
     +`background-color:transparent!important;`
     +`box-shadow:none!important;`
     +`border-bottom:1px solid rgba(255,255,255,.15)!important;`
     +`}`
     +`details-menu[role="menu"] .SelectMenu-list a.SelectMenu-item{`
     +`background:transparent!important;`
     +`background-color:transparent!important;`
     +`box-shadow:none!important;`
     +`border:0!important;`
     +`}`
     +`details-menu[role="menu"] .SelectMenu-list a.SelectMenu-item:hover{`
     +`background:rgba(255,255,255,.10)!important;`
     +`}`
     +`details-menu[role="menu"] .SelectMenu-list a.SelectMenu-item[aria-checked="true"]{`
     +`background:rgba(255,255,255,.06)!important;`
     +`}`;
 }
if(/(^|\.)apkmirror\.com$/.test(Utils.getHost())){
  css += `
  html body .search-filter-button{display:none!important;}
  html body .searchbox-parent.open .search-filter-button{
    display:inline-flex!important;
    align-items:center!important;
    justify-content:center!important;
  }
  `;
}
if(/(^|\.)apkcombo\.(com|org)$/.test(Utils.getHost())){
  const nb=Number(cfg.nativeElementBlur)||0;
  const BF=nb>0
    ?`backdrop-filter:blur(${nb}px) saturate(140%)!important;-webkit-backdrop-filter:blur(${nb}px) saturate(140%)!important;`
    :`backdrop-filter:none!important;-webkit-backdrop-filter:none!important;`;
  css += `
  html body .navbar-burger,
  html body .navbar-burger.burger,
  html body .navbar-burger.is-active{
    box-sizing:border-box!important;
    width:44px!important;
    height:44px!important;
    padding:0!important;
    margin:0!important;
    display:inline-flex!important;
    flex-direction:column!important;
    align-items:center!important;
    justify-content:center!important;
    gap:4px!important;
    background-color:rgba(255,255,255,.10)!important;
    background-image:none!important;
    backdrop-filter:blur(16px) saturate(130%)!important;
    -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
    border:1px solid rgba(255,255,255,.30)!important;
    border-radius:9999px!important;
    box-shadow:${LGGC.shadow}!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    cursor:pointer!important;
    transition:background-color .2s,border-color .2s!important;
  }
  html body .navbar-burger.burger:hover,
  html body .navbar-burger.is-active{
    background-color:rgba(255,255,255,.16)!important;
    border-color:rgba(255,255,255,.42)!important;
  }
  html body .navbar-burger.burger span,
  html body .navbar-burger.is-active span{
    display:block!important;
    width:18px!important;
    height:2px!important;
    margin:0!important;
    padding:0!important;
    background-color:currentColor!important;
    background-image:none!important;
    border:0!important;
    border-radius:2px!important;
    box-shadow:none!important;
    opacity:1!important;
    transform:none!important;
  }
  html body .navbar-menu,
  html body .navbar-menu.is-active{
    background-color:rgba(255,255,255,.10)!important;
    background-image:none!important;
    ${BF}
    border:1px solid rgba(255,255,255,.30)!important;
    border-radius:20px!important;
    box-shadow:${LGGC.shadow}!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    overflow:hidden!important;
    margin-top:8px!important;
    padding:8px!important;
  }
  html body .navbar-menu .navbar-start,
  html body .navbar-menu .navbar-end,
  html body .navbar-menu .navbar-item,
  html body .navbar-menu .navbar-link{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
  }
  html body .navbar-menu .navbar-item,
  html body .navbar-menu .navbar-link{
    border-radius:10px!important;
    transition:background-color .2s!important;
  }
  html body .navbar-menu .navbar-item:hover,
  html body .navbar-menu .navbar-link:hover{
    background-color:rgba(255,255,255,.10)!important;
  }
  html body .navbar-menu .navbar-dropdown,
  html body .navbar-dropdown{
    background-color:rgba(255,255,255,.12)!important;
    background-image:none!important;
    ${BF}
    border:1px solid rgba(255,255,255,.30)!important;
    border-radius:18px!important;
    box-shadow:${LGGC.shadow}!important;
    overflow:hidden!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    padding:6px!important;
    margin-top:6px!important;
  }
  html body .navbar-menu .navbar-dropdown ul,
  html body .navbar-menu .navbar-dropdown li,
  html body .navbar-menu .navbar-dropdown li *,
  html body .navbar-menu .navbar-dropdown a{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
    border-color:transparent!important;
  }
  html body .navbar-menu .navbar-dropdown li,
  html body .navbar-menu .navbar-dropdown a{
    border-radius:10px!important;
    transition:background-color .2s!important;
  }
  html body .navbar-menu .navbar-dropdown li:hover,
  html body .navbar-menu .navbar-dropdown a:hover{
    background-color:rgba(255,255,255,.14)!important;
  }
  `;
}
if(/(^|\.)apkpure\.com$/.test(Utils.getHost())){
  const nb=Number(cfg.nativeElementBlur)||0;
  const BF=nb>0
    ?`backdrop-filter:blur(${nb}px) saturate(140%)!important;-webkit-backdrop-filter:blur(${nb}px) saturate(140%)!important;`
    :`backdrop-filter:none!important;-webkit-backdrop-filter:none!important;`;
  const dark=cfg.theme===1;
  const txtColor=dark?'#ddd':'#222';
  const glassBg=dark?`rgba(${LGGC.bgDark},.45)`:`rgba(${LGGC.bgLight},.12)`;
  const glassBorder=dark?'rgba(255,255,255,.18)':'rgba(255,255,255,.45)';
  css += `
  html body #nav_new,
  html body #nav_new *:not(i):not(svg):not(svg *),
  html body .nav_new,
  html body .nav_new *:not(i):not(svg):not(svg *){
    color:${txtColor}!important;
  }
  html body #nav_new,
  html body .nav_new{
    background-color:${glassBg}!important;
    background-image:none!important;
    ${BF}
    border:1px solid ${glassBorder}!important;
    box-shadow:${LGGC.shadow}!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
  }
  html body #nav_new .item,
  html body #nav_new .item>a,
  html body #nav_new .item>span,
  html body #nav_new .nav_user_new,
  html body #nav_new .close_item,
  html body #nav_new .menu-divider,
  html body #nav_new .nav_submenu,
  html body #nav_new .nav_submenu-item,
  html body #nav_new .menu_list,
  html body #nav_new .menu_body,
  html body #nav_new .nav-action-list,
  html body #nav_new .nav-action{
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
  }
  html body #nav_new .nav_user_img{
    border-radius:50%!important;
    visibility:visible!important;
    opacity:1!important;
  }
  html body #nav_new svg,
  html body #nav_new svg *,
  html body #nav_new i,
  html body #nav_new i::before,
  html body #nav_new i::after{
    fill:currentColor!important;
    stroke:currentColor!important;
    color:inherit!important;
    visibility:visible!important;
    opacity:1!important;
  }
  html body #shadow{
    background:rgba(0,0,0,.5)!important;
    backdrop-filter:none!important;
    -webkit-backdrop-filter:none!important;
    border-radius:0!important;
    box-shadow:none!important;
    overflow:visible!important;
  }
  `;
}
css += `
html body label.upload-zone,
html body .upload-zone,
html body .upload-zone *,
html body .upload-zone::before,
html body .upload-zone::after,
html body .upload-zone *::before,
html body .upload-zone *::after,
html body .upload-zone-inner,
html body .upload-zone-inner *,
html body .comp-icon-plus,
html body .comp-icon-plus *,
html body .upload-icon,
html body .plus,
html body .plus::before,
html body .plus::after{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
  -webkit-box-shadow:none!important;
  border-color:transparent!important;
  outline:none!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
  filter:none!important;
}
html body .comp-icon-plus::before,
html body .comp-icon-plus::after,
html body .plus::before,
html body .plus::after{
  background:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
}
`;
 css += `
 html body img[data-nimg="fill"][class*="mix-blend-multiply"]{
   opacity:0!important;
   mix-blend-mode:normal!important;
   visibility:hidden!important;
 }
 `;
if(/(^|\.)bmcx\.com$/.test(Utils.getHost())){
  css += `
  html body *:not(img):not(svg):not(video):not(canvas){
    background-image:none!important;
  }
  `;
}
if(/(^|\.)ip138\.com$/.test(Utils.getHost())){
  css += `
  html body #ip,
  html body #ip:focus,
  html body #ip:focus-visible,
  html body .input-text,
  html body .input-text:focus,
  html body .input-button,
  html body .input-button:focus,
  html body .search,
  html body .search:focus-within,
  html body form[name="ipform"],
  html body form[name="ipform"] *{
    -webkit-appearance:none!important;
    appearance:none!important;
    outline:none!important;
    outline-offset:0!important;
    box-shadow:none!important;
    border-color:transparent!important;
  }
  html body input.input-text[type],
  html body input#ip{
    border-radius:9999px!important;
    -webkit-appearance:none!important;
    appearance:none!important;
    box-sizing:border-box!important;
    background-color:rgba(255,255,255,.10)!important;
    background-image:none!important;
    backdrop-filter:blur(16px) saturate(130%)!important;
    -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
    border:1px solid rgba(255,255,255,.30)!important;
    box-shadow:${LGGC.shadow}!important;
    color:inherit!important;
    outline:none!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    transition:background-color .2s,border-color .2s,box-shadow .2s!important;
  }
  html body input.input-text[type]:hover,
  html body input.input-text[type]:focus,
  html body input.input-text[type]:focus-visible,
  html body input#ip:hover,
  html body input#ip:focus{
    background-color:rgba(255,255,255,.16)!important;
    border-color:rgba(255,255,255,.42)!important;
  }
  html body input.input-text[type]::placeholder,
  html body input#ip::placeholder{
    color:inherit!important;
    opacity:.6!important;
  }
  html body input.input-button[type],
  html body a.input-button[href]{
    border-radius:9999px!important;
    -webkit-appearance:none!important;
    appearance:none!important;
    box-sizing:border-box!important;
    background-color:rgba(152,221,152,.22)!important;
    background-image:none!important;
    backdrop-filter:blur(16px) saturate(130%)!important;
    -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
    border:1px solid rgba(152,221,152,.42)!important;
    box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
               inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
               inset 0 0 3px rgba(15,23,42,.35),
               inset 0 0 12px rgba(152,221,152,.20),
               0 8px 20px rgba(15,23,42,.16)!important;
    color:inherit!important;
    cursor:pointer!important;
    text-decoration:none!important;
    display:inline-flex!important;
    align-items:center!important;
    justify-content:center!important;
    font-weight:700!important;
    letter-spacing:.5px!important;
    outline:none!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    transition:background-color .2s,border-color .2s!important;
  }
  html body input.input-button[type]:hover,
  html body a.input-button[href]:hover{
    background-color:rgba(152,221,152,.34)!important;
    border-color:rgba(152,221,152,.60)!important;
  }
  html body .mod-search .search,
  html body .mod-form .bd,
  html body .mod-form .bd form{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
  }
  `;
}
if(/(^|\.)nmc\.cn$/.test(Utils.getHost())){
  css += `
  html body button#nmc-product-list.btn.dropdown-toggle,
  html body button#nmc-product-list,
  html body button.btn.btn-default.dropdown-toggle[id="dropdownMenu1"],
  html body button.btn.btn-default.dropdown-toggle{
    -webkit-appearance:none!important;
    appearance:none!important;
    box-sizing:border-box!important;
    border-radius:9999px!important;
    background:rgba(152,221,152,.22)!important;
    background-color:rgba(152,221,152,.22)!important;
    background-image:none!important;
    backdrop-filter:blur(16px) saturate(130%)!important;
    -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
    border:1px solid rgba(152,221,152,.42)!important;
    box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
               inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
               inset 0 0 3px rgba(15,23,42,.35),
               inset 0 0 12px rgba(152,221,152,.20),
               0 8px 20px rgba(15,23,42,.16)!important;
    color:inherit!important;
    cursor:pointer!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    transition:background-color .2s,border-color .2s,box-shadow .2s!important;
    height:40px!important;
    line-height:40px!important;
    padding:0 18px!important;
    font-weight:600!important;
  }
  html body button#nmc-product-list{
    width:auto!important;
    min-width:40px!important;
  }
  html body button#nmc-product-list:hover,
  html body button#nmc-product-list:focus,
  html body button#nmc-product-list[aria-expanded="true"],
  html body button.btn.btn-default.dropdown-toggle:hover,
  html body button.btn.btn-default.dropdown-toggle:focus,
  html body button.btn.btn-default.dropdown-toggle.open,
  html body button.btn.btn-default.dropdown-toggle[aria-expanded="true"]{
    background-color:rgba(152,221,152,.34)!important;
    border-color:rgba(152,221,152,.60)!important;
    color:inherit!important;
  }
  html body button#nmc-product-list .iconfont,
  html body button#nmc-product-list i,
  html body button.btn.btn-default.dropdown-toggle .caret{
    background:transparent!important;
    color:inherit!important;
    text-shadow:none!important;
  }
  html body button.btn.btn-default.dropdown-toggle .caret{
    border-top-color:currentColor!important;
    border-bottom-color:currentColor!important;
  }
  html body .dropdown.open > .dropdown-menu,
  html body .dropdown-menu{
    background-color:rgba(28,30,38,.72)!important;
    background-image:none!important;
    backdrop-filter:blur(18px) saturate(140%)!important;
    -webkit-backdrop-filter:blur(18px) saturate(140%)!important;
    border:1px double rgba(255,255,255,.18)!important;
    border-radius:18px!important;
    box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
               inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
               inset 0 0 3px rgba(15,23,42,.35),
               0 16px 32px rgba(15,23,42,.24)!important;
    overflow:hidden!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    padding:6px 0!important;
  }
  html body .dropdown.open > .dropdown-menu > li > a,
  html body .dropdown-menu > li > a{
    background:transparent!important;
    background-color:transparent!important;
    color:inherit!important;
  }
  html body .dropdown.open > .dropdown-menu > li > a:hover,
  html body .dropdown-menu > li > a:hover,
  html body .dropdown-menu > li.active > a{
    background-color:rgba(255,255,255,.10)!important;
    color:inherit!important;
  }
  `;
}
css += `
html body form.searchForm .input-group.searchInput{
  display:flex!important;
  align-items:center!important;
  box-sizing:border-box!important;
  background-color:rgba(255,255,255,.10)!important;
  background-image:none!important;
  backdrop-filter:blur(16px) saturate(130%)!important;
  -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
  border:1px solid rgba(255,255,255,.30)!important;
  border-radius:9999px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
             inset 0 0 3px rgba(15,23,42,.35),
             0 8px 20px rgba(15,23,42,.16)!important;
  overflow:hidden!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  transition:background-color .2s,border-color .2s,box-shadow .2s!important;
}
html body form.searchForm .input-group.searchInput:hover,
html body form.searchForm .input-group.searchInput:focus-within{
  background-color:rgba(255,255,255,.16)!important;
  border-color:rgba(255,255,255,.42)!important;
}
html body form.searchForm #searchInput,
html body form.searchForm .input-group.searchInput .form-control{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  outline:none!important;
  -webkit-appearance:none!important;
  appearance:none!important;
  color:inherit!important;
  flex:1 1 auto!important;
  width:auto!important;
  height:40px!important;
  line-height:40px!important;
  padding:0 18px!important;
  min-width:0!important;
}
html body form.searchForm #searchInput::placeholder{
  color:inherit!important;
  opacity:.6!important;
}
html body form.searchForm #indexSearchButton,
html body form.searchForm .input-group.searchInput .input-group-addon#indexSearchButton{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  border-radius:0!important;
  color:inherit!important;
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  flex:0 0 auto!important;
  height:40px!important;
  line-height:40px!important;
  padding:0 14px!important;
  cursor:pointer!important;
  transition:background-color .2s!important;
}
html body form.searchForm #indexSearchButton:hover{
  background-color:rgba(255,255,255,.10)!important;
}
html body form.searchForm #indexSearchButton .iconfont,
html body form.searchForm #indexSearchButton i{
  background:transparent!important;
  color:inherit!important;
  text-shadow:none!important;
}
html body form.searchForm #hotCity{
  background-color:rgba(28,30,38,.72)!important;
  background-image:none!important;
  backdrop-filter:blur(18px) saturate(140%)!important;
  -webkit-backdrop-filter:blur(18px) saturate(140%)!important;
  border:1px double rgba(255,255,255,.18)!important;
  border-radius:18px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
             inset 0 0 3px rgba(15,23,42,.35),
             0 16px 32px rgba(15,23,42,.24)!important;
  overflow:hidden!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  padding:10px 14px!important;
}
html body form.searchForm #hotCity .cities a,
html body form.searchForm #hotCity .ch{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  color:inherit!important;
}
html body form.searchForm #hotCity .cities a:hover{
  background-color:rgba(255,255,255,.10)!important;
  border-radius:6px!important;
}
`;
if(/(^|\.)nmc\.cn$/.test(Utils.getHost())){
  css += `
  html body .navbar_sub,
  html body .navbar_sub.shadow{
    background-color:rgba(255,255,255,.08)!important;
    background-image:none!important;
    backdrop-filter:blur(18px) saturate(130%)!important;
    -webkit-backdrop-filter:blur(18px) saturate(130%)!important;
    border:1px solid rgba(255,255,255,.28)!important;
    border-top:0!important;
    border-radius:0 0 ${LGGC.overlayRadius} ${LGGC.overlayRadius}!important;
    box-shadow:${LGGC.shadow}!important;
    overflow:hidden!important;
    isolation:isolate!important;
    transform:translateZ(0)!important;
    padding:6px 0!important;
    }
  html body .navbar_sub ul,
  html body .navbar_sub li,
  html body .navbar_sub li a,
  html body .navbar_sub li a:hover,
  html body .navbar_sub li a:focus{
    background-color:transparent!important;
    background-image:none!important;
    }
  html body .navbar_sub li a{
    border-radius:10px!important;
    transition:background-color .2s!important;
    }
  html body .navbar_sub li a:hover{
    background-color:rgba(255,255,255,.10)!important;
    }
  html body .navbar_sub li a.city{
    border-right-color:transparent!important;
    }
  `;
}
if(/(^|\.)chacuo\.net$/.test(Utils.getHost())){
  css += `
  html body .mail_hero,
  html body .mail_hero h3,
  html body .mail_hero h3 *,
  html body .mail_hero p,
  html body .mail_hero p *,
  html body .mail_hero_copy,
  html body .mail_hero_copy *,
  html body .mail_hero_copy strong,
  html body .mail_hero_copy b,
  html body .mail_hero_copy .blue,
  html body .mail_hero_copy .text-primary,
  html body .mail_hero a,
  html body .mail_hero_copy a{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
  }
  html body .mail_main_card,
  html body .convert.radis.shadow.mail_main_card,
  html body .convert.radis,
  html body .mail_main_card .m_b10,
  html body .mail_main_card .m_t10,
  html body .mail_main_card .mail_console_bar,
  html body .mail_main_card .textarea,
  html body .mail_main_card table,
  html body .mail_main_card thead,
  html body .mail_main_card tbody,
  html body .mail_main_card tr,
  html body .mail_main_card th,
  html body .mail_main_card td{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
  }
  html body #mailtooltipss,
  html body #mailview td,
  html body #mailview thead td{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
  }
  html body #navbar_left,
  html body #navbar_left .navbar-collapse,
  html body #navbar_left .list-group,
  html body #navbar_left .list-group-item,
  html body #navbar_left .list-group-item-info,
  html body #navbar_left .list-group-item.text-center,
  html body #navbar_left .mail_nav_title,
  html body #navbar_left .mail_nav_title strong,
  html body #navbar_left .hidden-xs,
  html body #navbar_left .ad1293{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
    border-color:transparent!important;
  }
  html body #navbar_left .list-group-item:hover,
  html body #navbar_left .list-group-item:focus{
    background-color:rgba(255,255,255,.10)!important;
    border-radius:10px!important;
  }
  html body #navbar_left .mail_nav_title strong{
    color:inherit!important;
    opacity:.7!important;
  }
  html body #navbar_bottom,
  html body #navbar_bottom *,
  html body .mail_workspace,
  html body .mail_workspace .mail_form_shell,
  html body .mail_workspace .form-group,
  html body .mail_workspace .input-group,
  html body .mail_workspace .mail_status_bar,
  html body .mail_workspace .mail_inbox_panel,
  html body .mail_workspace .panel,
  html body .mail_workspace .panel-body,
  html body .mail_workspace .panel-heading,
  html body .mail_workspace .table-responsive,
  html body .mail_workspace table,
  html body .mail_workspace thead,
  html body .mail_workspace tbody,
  html body .mail_workspace tr,
  html body .mail_workspace th,
  html body .mail_workspace td,
  html body .mail_workspace .bg-info,
  html body .mail_workspace .mail_updates,
  html body .mail_workspace .cc-ul,
  html body .mail_workspace .alert,
  html body .mail_workspace .alert-info{
    background:transparent!important;
    background-color:transparent!important;
    background-image:none!important;
    box-shadow:none!important;
  }
  html body .mail_main_card,
  html body .mail_workspace .panel,
  html body .mail_workspace .panel-body,
  html body .mail_workspace .table,
  html body .mail_workspace th,
  html body .mail_workspace td,
  html body #maillist th,
  html body #maillist td{
    border-color:rgba(255,255,255,.18)!important;
  }
  html body .mail_hero_copy .blue,
  html body .mail_hero_copy .text-primary,
  html body .mail_workspace #stat_total,
  html body .mail_workspace #stat_refuse,
  html body .mail_workspace #stat_suc,
  html body .mail_workspace #stat_cur{
    color:#98DD98!important;
  }
  `;
}
css += `
html body form.hero-search[role="search"],
html body form[role="search"].hero-search,
html body form.hero-search{
  display:flex!important;
  flex-direction:row!important;
  flex-wrap:nowrap!important;
  align-items:center!important;
  gap:8px!important;
  padding:6px 6px 6px 20px!important;
  box-sizing:border-box!important;
  background:rgba(255,255,255,.10)!important;
  background-color:rgba(255,255,255,.10)!important;
  background-image:none!important;
  backdrop-filter:blur(16px) saturate(130%)!important;
  -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
  border:1px solid rgba(255,255,255,.30)!important;
  border-radius:9999px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
             inset 0 0 3px rgba(15,23,42,.35),
             0 8px 20px rgba(15,23,42,.16)!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  overflow:visible!important;
  transition:background-color .2s,border-color .2s!important;
}
html body form.hero-search[role="search"]:hover,
html body form.hero-search[role="search"]:focus-within,
html body form[role="search"].hero-search:hover,
html body form[role="search"].hero-search:focus-within,
html body form.hero-search:hover,
html body form.hero-search:focus-within{
  background:rgba(255,255,255,.16)!important;
  background-color:rgba(255,255,255,.16)!important;
  border-color:rgba(255,255,255,.42)!important;
}
html body form.hero-search > input[name="search"],
html body form.hero-search > input[type="text"],
html body form.hero-search input{
  flex:1 1 auto!important;
  width:auto!important;
  min-width:0!important;
  max-width:100%!important;
  height:auto!important;
  line-height:1.4!important;
  padding:6px 0!important;
  margin:0!important;
  box-sizing:border-box!important;
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  border-radius:0!important;
  box-shadow:none!important;
  outline:none!important;
  -webkit-appearance:none!important;
  appearance:none!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
  color:inherit!important;
}
html body form.hero-search > input[name="search"]::placeholder,
html body form.hero-search > input[type="text"]::placeholder,
html body form.hero-search input::placeholder{
  color:inherit!important;
  opacity:.6!important;
}
html body form.hero-search > button.btn.btn-brand[type="submit"],
html body form.hero-search > button.btn.btn-brand,
html body form.hero-search > button[type="submit"]{
  flex:0 0 auto!important;
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  gap:6px!important;
  height:38px!important;
  line-height:38px!important;
  padding:0 22px!important;
  box-sizing:border-box!important;
  width:auto!important;
  max-width:max-content!important;
  white-space:nowrap!important;
  -webkit-appearance:none!important;
  appearance:none!important;
  background:rgba(152,221,152,.22)!important;
  background-color:rgba(152,221,152,.22)!important;
  background-image:none!important;
  backdrop-filter:blur(16px) saturate(130%)!important;
  -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
  border:1px solid rgba(152,221,152,.42)!important;
  border-radius:9999px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
             inset 0 0 3px rgba(15,23,42,.35),
             inset 0 0 12px rgba(152,221,152,.20),
             0 8px 20px rgba(15,23,42,.16)!important;
  color:inherit!important;
  font-weight:700!important;
  letter-spacing:.5px!important;
  cursor:pointer!important;
  text-decoration:none!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  transition:background-color .2s,border-color .2s!important;
}
html body form.hero-search > button.btn.btn-brand:hover,
html body form.hero-search > button[type="submit"]:hover,
html body form.hero-search > button.btn.btn-brand:focus,
html body form.hero-search > button[type="submit"]:focus{
  background:rgba(152,221,152,.34)!important;
  background-color:rgba(152,221,152,.34)!important;
  border-color:rgba(152,221,152,.60)!important;
  color:inherit!important;
}
html body form.hero-search > button.btn.btn-brand svg,
html body form.hero-search > button.btn.btn-brand svg use,
html body form.hero-search > button.btn.btn-brand svg path,
html body form.hero-search > button[type="submit"] svg,
html body form.hero-search > button[type="submit"] svg use{
  width:1em!important;
  height:1em!important;
  fill:currentColor!important;
  stroke:currentColor!important;
  background:transparent!important;
  color:inherit!important;
}
`;
css += `pre,pre.my-ua,pre:not([class*="highlight"]):not([class*="language-"]){`
     + `background:transparent!important;`
     + `background-color:transparent!important;`
     + `background-image:none!important;`
     + `box-shadow:none!important;}`
     + `pre::before,pre::after{`
     + `background:transparent!important;`
     + `background-color:transparent!important;`
     + `background-image:none!important;}`;

css += `html body h2 em,html body h2 em span,html body h2 em > span,`
     + `html body h2 em *,html body h2 em *::before,html body h2 em *::after,`
     + `html body #nav-menu1 h2 em,html body #nav-menu1 h2 em span,`
     + `html body #nav-menu2 h2 em,html body #nav-menu2 h2 em span,`
     + `html body #index-chat h2 em,html body #index-chat h2 em span{`
     + `background:transparent!important;`
     + `background-color:transparent!important;`
     + `background-image:none!important;`
     + `box-shadow:none!important;`
     + `border-color:transparent!important;}`
     + `html body h2 em::before,html body h2 em::after,`
     + `html body h2 em span::before,html body h2 em span::after{`
     + `background:transparent!important;`
     + `background-color:transparent!important;`
     + `background-image:none!important;`
     + `box-shadow:none!important;}`;

css += `html body h2,html body h2 *,`
     + `html body #nav-menu1 h2,html body #nav-menu1 h2 *,`
     + `html body #nav-menu2 h2,html body #nav-menu2 h2 *,`
     + `html body #index-chat h2,html body #index-chat h2 *{`
     + `background:transparent!important;`
     + `background-color:transparent!important;`
     + `background-image:none!important;`
     + `box-shadow:none!important;}`;

 css += ADM_SEARCH_GLASS_CSS;

css += `
html body code,
html body code.mdx-code-inline,
html body .mdx-code-inline,
html body :not(pre) > code,
html body kbd,
html body samp,
html body mark,
html body ins,
html body del,
html body .mdx-highlight,
html body [class*="mdx-highlight"]{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
  border:0!important;
  outline:none!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
  color:inherit!important;
}
html body code *,
html body code.mdx-code-inline *,
html body .mdx-code-inline *,
html body kbd *,
html body samp *,
html body mark *,
html body ins *,
html body del *,
html body .mdx-highlight *,
html body [class*="mdx-highlight"] *,
html body .mdx-highlight::before,
html body .mdx-highlight::after,
html body [class*="mdx-highlight"]::before,
html body [class*="mdx-highlight"]::after{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
  border:0!important;
  outline:none!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
}
html body [data-highlight-icon]::before,
html body [data-highlight-icon]::after{
  background:transparent!important;
  background-image:none!important;
}
`;
css += `
html body .share-user-info,
html body .nd-share-user,
html body .file-content,
html body .m-item,
html body .m-group-item{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
}
html body .nd-share-user[style],
html body .file-content[style],
html body .m-item[style]{
  background-color:transparent!important;
}
`;
css += `
html body .notice-banner,
html body [class*="notice-banner"]{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
  border-color:transparent!important;
  --banner-fade-color:transparent!important;
  --banner-fade-left-color:transparent!important;
}
html body .notice-banner::before,
html body .notice-banner::after,
html body [class*="notice-banner"]::before,
html body [class*="notice-banner"]::after{
  background:transparent!important;
  background-image:none!important;
}
`;
 return css+ROOT_HARDEN;}
};

const SiteAdapters={
isXSite(){const h=Utils.getHost();return /(^|\.)x\.com$/.test(h)||/(^|\.)twitter\.com$/.test(h);},
isTiebaSite(){return /(^|\.)tieba\.baidu\.com$/.test(Utils.getHost());},
is123PanSite(){return /(^|\.)123pan\.(com|cn)$/.test(Utils.getHost());},
isGoogleSite(){return /(^|\.)google\.[a-z.]+$/.test(Utils.getHost());},
isSymblSite(){return /(^|\.)symbl\.cc$/.test(Utils.getHost());},

symblCSS(){
 return `/* === symbl.cc 清场 === */
html body,
html body *:not(img):not(svg):not(video):not(iframe){
  background-color:transparent!important;
}
html body::before,
html body::after,
html body *::before,
html body *::after{
  background-color:transparent!important;
}
html body .search-form__form--main,
html body #search-form.search-form__form--main,
html body .search-form-main,
html body .header__search,
html body .main-page__search-wrapper{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
  border:0!important;
  box-shadow:none!important;
  padding:0!important;
  border-radius:0!important;
  max-width:none!important;
  margin:0!important;
  overflow:visible!important;
  transform:none!important;
  isolation:auto!important;
}
html body .search-form__form:not(.search-form__form--main),
html body #search-form:not(.search-form__form--main){
  background-color:rgba(255,255,255,.08)!important;
  background-image:none!important;
  backdrop-filter:blur(18px) saturate(140%)!important;
  -webkit-backdrop-filter:blur(18px) saturate(140%)!important;
  border:1px solid rgba(255,255,255,.28)!important;
  border-radius:24px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.85),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.78),
             inset 0 0 3px rgba(15,23,42,.28),
             0 16px 40px rgba(15,23,42,.22)!important;
  overflow:hidden!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  padding:10px!important;
  box-sizing:border-box!important;
}
html body .search-form__block-input{
  background-color:rgba(255,255,255,.10)!important;
  background-image:none!important;
  backdrop-filter:blur(16px) saturate(130%)!important;
  -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
  border:1px solid rgba(255,255,255,.30)!important;
  border-radius:9999px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
             inset 0 0 3px rgba(15,23,42,.35),
             0 8px 20px rgba(15,23,42,.16)!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  transition:background-color .2s, border-color .2s, box-shadow .2s!important;
}
html body .search-form__block-input:hover,
html body .search-form__block-input:focus-within{
  background-color:rgba(255,255,255,.16)!important;
  border-color:rgba(255,255,255,.42)!important;
}
html body .search-form__input,
html body #search-query{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  outline:none!important;
  color:inherit!important;
}
html body .search-form__icon{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  color:inherit!important;
}
html body .search-form__search-btn{
  background-color:rgba(255,255,255,.18)!important;
  background-image:none!important;
  backdrop-filter:blur(8px) saturate(100%)!important;
  -webkit-backdrop-filter:blur(8px) saturate(100%)!important;
  border:1px solid rgba(255,255,255,.30)!important;
  border-radius:9999px!important;
  color:inherit!important;
  box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.5),
             inset -1.2px 1.2px 1px -1px rgba(255,255,255,.4),
             0 6px 14px rgba(15,23,42,.16)!important;
  transition:background-color .2s!important;
}
html body .search-form__search-btn:hover{
  background-color:rgba(255,255,255,.30)!important;
}
html body .search-form__mobile-open-button{
  background:transparent!important;
  background-color:transparent!important;
  border:0!important;
  box-shadow:none!important;
  color:inherit!important;
}
html body .search-result{
  background-color:rgba(255,255,255,.05)!important;
  background-image:none!important;
  backdrop-filter:blur(18px) saturate(100%)!important;
  -webkit-backdrop-filter:blur(18px) saturate(100%)!important;
  border:1px solid rgba(255,255,255,.28)!important;
  border-radius:20px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.85),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.78),
             inset 0 0 3px rgba(15,23,42,.28),
             0 16px 32px rgba(15,23,42,.22)!important;
  overflow:hidden!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
}
html body .search-result__link{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  color:inherit!important;
  transition:background-color .15s!important;
}
html body .search-result__link:hover,
html body .search-result__link:focus{
  background-color:rgba(255,255,255,.10)!important;
}
html body .search-result__info,
html body .search-result__symbol,
html body .search-result__symbol img{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
}
html body .search-result__history-title{
  background:transparent!important;
  color:inherit!important;
  opacity:.6!important;
}
html body .input-search{
  background-color:rgba(255,255,255,.10)!important;
  background-image:none!important;
  backdrop-filter:blur(16px) saturate(130%)!important;
  -webkit-backdrop-filter:blur(16px) saturate(130%)!important;
  border:1px solid rgba(255,255,255,.30)!important;
  border-radius:9999px!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.92),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.90),
             inset 0 0 3px rgba(15,23,42,.35),
             0 8px 20px rgba(15,23,42,.16)!important;
  isolation:isolate!important;
  transform:translateZ(0)!important;
  transition:background-color .2s, border-color .2s, box-shadow .2s!important;
  overflow:hidden!important;
}
html body .input-search:hover,
html body .input-search:focus-within{
  background-color:rgba(255,255,255,.16)!important;
  border-color:rgba(255,255,255,.42)!important;
}
html body .input-search__input,
html body input.input-search__input{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  outline:none!important;
  color:inherit!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
  -webkit-appearance:none!important;
  appearance:none!important;
  border-radius:9999px!important;
}
html body .input-search__input::placeholder{
  color:inherit!important;
  opacity:.6!important;
}
html body .input-search__icon,
html body .input-search__clear,
html body .input-search__button,
html body .input-search__btn{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  color:inherit!important;
}
html body .search-page__tabs-wrapper,
html body .search-page__tabs-wrapper .gradient,
html body .search-page__tabs-wrapper .gradient--left,
html body .search-page__tabs-wrapper .gradient--right{
  display:none!important;
  background:none!important;
  background-image:none!important;
  box-shadow:none!important;
}
html body .search-page__tabs,
html body .search-page__tabs .swiper-wrapper{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  box-shadow:none!important;
  border:0!important;
}
html body .search-tab{
  background-color:rgba(255,255,255,.10)!important;
  background-image:none!important;
  backdrop-filter:blur(12px) saturate(130%)!important;
  -webkit-backdrop-filter:blur(12px) saturate(130%)!important;
  border:1px solid rgba(255,255,255,.28)!important;
  border-radius:9999px!important;
  box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.72),
             inset -1.2px 1.2px 1px -1px rgba(255,255,255,.6),
             inset 0 0 3px rgba(15,23,42,.24),
             0 6px 14px rgba(15,23,42,.14)!important;
  color:inherit!important;
  transition:background-color .2s, border-color .2s, box-shadow .2s, transform .2s!important;
  transform:translateZ(0)!important;
  isolation:isolate!important;
  margin:2px 0;
}
html body .search-tab:hover{
  background-color:rgba(255,255,255,.16)!important;
  border-color:rgba(255,255,255,.42)!important;
}
html body .search-tab.active,
html body .search-tab[aria-current="page"]{
  background-color:rgba(255,255,255,.24)!important;
  border-color:rgba(255,255,255,.58)!important;
  box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.88),
             inset -1.5px 1.5px 1px -1px rgba(255,255,255,.78),
             0 0 14px rgba(255,255,255,.20),
             0 8px 22px rgba(15,23,42,.18)!important;
}
html body .search-tab__title,
html body .search-tab__count{
  background:transparent!important;
  background-color:transparent!important;
  background-image:none!important;
  border:0!important;
  box-shadow:none!important;
  color:inherit!important;
}
html body .search-tab__count{
  background-color:rgba(255,255,255,.14)!important;
  border:1px solid rgba(255,255,255,.22)!important;
  border-radius:9999px!important;
  padding:0 6px!important;
  min-width:18px!important;
  text-align:center!important;
  line-height:16px!important;
}
html body .search-tab.active .search-tab__count,
html body .search-tab[aria-current="page"] .search-tab__count{
  background-color:rgba(255,255,255,.30)!important;
  border-color:rgba(255,255,255,.42)!important;
}`;
},

pan123OverlayCSS(blur,alpha){
 const b=Number(blur)||0,a=Number(alpha);
 const alphaVal=Number.isFinite(a)?Utils.clamp(a,0,.8):.1;
 const gf=b>0?LGGC.filter(b):'none';
 const bg=`rgba(${LGGC.bgDark},${alphaVal})`;
// ⬇️ 把 drawer body 也纳入
 return `[class*="mfy_h-popup-module__body"],[class*="mfy_h-drawer-module__body"]{`
 +`background:${bg}!important;`
 +`background-color:${bg}!important;`
 +`background-image:none!important;`
 +`backdrop-filter:${gf}!important;`
 +`-webkit-backdrop-filter:${gf}!important;`
 +`box-shadow:${LGGC.shadow}!important;`
 +`border-radius:${LGGC.overlayRadius}!important;`
 +`overflow:hidden!important;`
 +`transform:translateZ(0)!important;`
 +`isolation:isolate!important;}`;
},
stripXHeaderBlur(){
 if(!SiteAdapters.isXSite()||CaptchaGuard.active)return;
 if(!Config.merge(Utils.getHost()).enabled)return;
 const prot=el=>{if(!el||!el.closest)return false;try{return !!el.closest(X_DROPDOWN_GUARD);}catch(e){return false;}};
 const glass=bg=>{
  if(!bg||bg==='transparent'||bg==='rgba(0, 0, 0, 0)')return false;
  const n=bg.match(/[\d.]+/g);if(!n||n.length<3)return false;
  const r=+n[0],g=+n[1],b=+n[2],a=n.length>=4?+n[3]:1;
  if(a<1)return true;
  return (Math.max(r,g,b)-Math.min(r,g,b))<24;};
 const clear=(el,st)=>{
  if(!el||!el.style||prot(el))return;
  st=st||getComputedStyle(el);
  const bf=st.backdropFilter||st.webkitBackdropFilter||'';
  if(bf&&bf!=='none'){
   setImp(el,'backdrop-filter','none');
   setImp(el,'-webkit-backdrop-filter','none');
  }
  if(glass(st.backgroundColor||''))setImp(el,'background-color','transparent');};
 const strip=anchor=>{
  if(!anchor)return;
  const col=anchor.closest?anchor.closest(XPC):null,stop=col||document.body;
  let header=null,el=anchor;
  for(let i=0;i<8&&el&&el!==stop&&el!==document.body;i++){
   const st=getComputedStyle(el),bf=st.backdropFilter||st.webkitBackdropFilter||'';
   if((bf&&bf!=='none')||st.position==='sticky'||st.position==='fixed')header=el;
   el=el.parentElement;}
  if(!header){header=anchor;for(let i=0;i<4&&header.parentElement&&header.parentElement!==stop;i++)header=header.parentElement;}
  if(prot(header))return;
  clear(header);
  let p=header.parentElement,hop=0;
  while(p&&p!==stop&&p!==document.body&&hop<5){clear(p);p=p.parentElement;hop++;}
  const kids=header.getElementsByTagName('*');
  for(let j=0;j<kids.length;j++)clear(kids[j]);};
 document.querySelectorAll(XABB).forEach(strip);
 document.querySelectorAll(XNAV).forEach(nav=>{
  strip(nav);
  if(!prot(nav)){
   setImp(nav,'background-color','transparent');
   setImp(nav,'backdrop-filter','none');
   setImp(nav,'-webkit-backdrop-filter','none');
  }});
 const X_BLUE=/rgb\(\s*29\s*,\s*155\s*,\s*240\s*\)|rgb\(\s*0\s*,\s*149\s*,\s*246\s*\)|#1d9bf0|#1da1f2/i;
 document.querySelectorAll('input[data-testid="SearchBox_Search_Input"]').forEach(inp=>{
  let el=inp,hops=0;
  while(el&&el!==document.body&&hops<8){
   if(el.style){
    const b=(el.style.border||'')+(el.style.borderColor||'')+(el.style.borderTopColor||'')+(el.style.borderBottomColor||'')+(el.style.boxShadow||'')+(el.style.webkitBoxShadow||'')+(el.style.outline||'')+(el.style.outlineColor||'');
    if(X_BLUE.test(b)){
     el.style.removeProperty('border');el.style.removeProperty('border-color');
     el.style.removeProperty('border-top-color');el.style.removeProperty('border-bottom-color');
     el.style.removeProperty('box-shadow');el.style.removeProperty('-webkit-box-shadow');
     el.style.removeProperty('outline');el.style.removeProperty('outline-color');
    }
   }
   el=el.parentElement;hops++;
  }
 });}
};

const StyleManager={
styleNode:null,nativeBlurNode:null,
styleFollowedBySiteSheet(node){
 let s=node.nextSibling;
 while(s){
  if(s.nodeType===1){
   const t=s.tagName;
   if(t==='LINK'&&(s.getAttribute('rel')||'').toLowerCase().indexOf('stylesheet')>-1)return true;
   if(t==='STYLE'&&s.id!==NATIVE_BLUR_STYLE_ID)return true;}
  s=s.nextSibling;}
 return false;},
ensureStyleNode(){
 const parent=document.head||document.documentElement;
 let s=StyleManager.styleNode;
 if(!s||!document.contains(s)){
  s=document.getElementById(STYLE_ID);
  if(!s){s=document.createElement('style');s.id=STYLE_ID;}
  parent.appendChild(s);StyleManager.styleNode=s;return s;}
 if(StyleManager.styleFollowedBySiteSheet(s)){
  parent.appendChild(s);
  const nb=StyleManager.nativeBlurNode||document.getElementById(NATIVE_BLUR_STYLE_ID);
  if(nb&&document.contains(nb))parent.appendChild(nb);}
 return s;},
removeStyle(){
 const s=StyleManager.styleNode||document.getElementById(STYLE_ID);
 if(s){s.remove();StyleManager.styleNode=null;}
 const nb=StyleManager.nativeBlurNode||document.getElementById(NATIVE_BLUR_STYLE_ID);
 if(nb){nb.remove();StyleManager.nativeBlurNode=null;}
 InlineStyleRestorer.restoreAll();
 ShadowFixer.restore();},
applyNativeBlur(b,theme){
 const css=b<=0?'':StyleBuilder.nativeBlur(b,theme);
 let s=StyleManager.nativeBlurNode||document.getElementById(NATIVE_BLUR_STYLE_ID);
 if(!css){if(s){s.remove();StyleManager.nativeBlurNode=null;}return;}
 if(!s||!document.contains(s)){s=document.createElement('style');s.id=NATIVE_BLUR_STYLE_ID;(document.head||document.documentElement).appendChild(s);StyleManager.nativeBlurNode=s;}
 if(s.textContent!==css)s.textContent=css;},
applySkeletonStyle(){
 if(CaptchaGuard.active)return;
 const cfg=Config.merge(Utils.getHost());
 if(!cfg.enabled)return;
 const s=StyleManager.ensureStyleNode();
 if(s.textContent)return;
 s.textContent=StyleBuilder.skeleton(cfg);},
applyStyle(){
 if(CaptchaGuard.active)return;
 const cfg=Config.merge(Utils.getHost());
 if(!cfg.enabled){StyleManager.removeStyle();BackgroundImage.setUrl(null);BackgroundImage.cacheKey=null;return;}
 let eff=cfg,url=BackgroundImage.url||'';
 if(LivePreview.config){
  eff=Object.assign({},cfg,LivePreview.config,{enabled:true});
  url=ImageStore.isCacheKey(eff.url)?(BackgroundImage.url||''):(eff.url||'');}
 const css=StyleBuilder.buildAll(eff,url),s=StyleManager.ensureStyleNode();
 if(s.textContent!==css)s.textContent=css;
 StyleManager.applyNativeBlur(eff.nativeElementBlur,eff.theme);
 SiteAdapters.stripXHeaderBlur();},
async applyStyleFull(){if(!BackgroundImage.ready)await BackgroundImage.preload();StyleManager.applyStyle();},
applyAgain(){Config.invalidate();BackgroundImage.ready=false;StyleManager.applyStyleFull();OverlayEnhancer.request();ShadowFixer.run();}
};

const CaptchaGuard={
active:false,_lastCheck:0,_enterTimer:null,_recoverTimer:null,
CF_STRUCTURE_SELECTORS:['input[name="cf-turnstile-response"]','[id^="cf-chl-widget"]','[id^="cf-chl-"]','#challenge-error-text','[class*="challenge-platform"]'],
isCfStructure(){
 try{
  if(typeof window._cf_chl_opt!=='undefined')return true;
  for(let i=0;i<CaptchaGuard.CF_STRUCTURE_SELECTORS.length;i++){
   if(document.querySelector(CaptchaGuard.CF_STRUCTURE_SELECTORS[i]))return true;
  }
 }catch(e){}
 return false;},
throttledCheck(){const n=Date.now();if(n-CaptchaGuard._lastCheck<300)return;CaptchaGuard._lastCheck=n;CaptchaGuard.check();},
isRealCaptcha(el){
 if(!el)return false;
 if(el.tagName==='IFRAME'&&CAPTCHA_IGNORE_SRC.test(el.src||''))return false;
 const st=getComputedStyle(el);
 if(st.display==='none'||st.visibility==='hidden')return false;
 if(parseFloat(st.opacity||'1')<=0)return false;
 const r=el.getBoundingClientRect();
 return r.width>20&&r.height>20;},
findVisible(){
 if(CaptchaGuard.isCfStructure())return true;
 if(!document.body)return false;
 for(const sel of CAPTCHA_SELECTORS){
  try{const n=document.body.querySelectorAll(sel);for(let i=0;i<n.length;i++)if(CaptchaGuard.isRealCaptcha(n[i]))return true;}catch(e){}}
 return false;},
check(){
 const host=Utils.getHost();
 if(SPA_WHITELIST.some(d=>host===d||host.endsWith('.'+d))){if(CaptchaGuard.active){CaptchaGuard.active=false;StyleManager.applyStyle();}return;}
 if(CF_TITLE_RE.test((document.title||'').toLowerCase())){
   if(CaptchaGuard._enterTimer){clearTimeout(CaptchaGuard._enterTimer);CaptchaGuard._enterTimer=null;}
   if(CaptchaGuard._recoverTimer){clearTimeout(CaptchaGuard._recoverTimer);CaptchaGuard._recoverTimer=null;}
   if(!CaptchaGuard.active){CaptchaGuard.active=true;StyleManager.removeStyle();}
   return;
 }
 if(CaptchaGuard.findVisible()){
   if(CaptchaGuard._recoverTimer){clearTimeout(CaptchaGuard._recoverTimer);CaptchaGuard._recoverTimer=null;}
   if(!CaptchaGuard.active&&!CaptchaGuard._enterTimer){
    CaptchaGuard._enterTimer=setTimeout(()=>{
     CaptchaGuard._enterTimer=null;
     if(!CaptchaGuard.active&&CaptchaGuard.findVisible()){CaptchaGuard.active=true;StyleManager.removeStyle();}},500);}
   return;
 }
 if(CaptchaGuard._enterTimer){clearTimeout(CaptchaGuard._enterTimer);CaptchaGuard._enterTimer=null;}
 if(CaptchaGuard.active){
   if(CaptchaGuard._recoverTimer)clearTimeout(CaptchaGuard._recoverTimer);
   CaptchaGuard._recoverTimer=setTimeout(()=>{
    CaptchaGuard._recoverTimer=null;
    if(!CaptchaGuard.findVisible()&&CaptchaGuard.active){CaptchaGuard.active=false;StyleManager.applyStyle();}},1500);}
 }
};

const ShadowFixer={
_done:new WeakSet(),
_injectedStyles:[],
_lastRun:0,
_SKIP:/eruda|chobitsu|chii|devtools|inspector|translate-ui|tu-panel|tu-btn|vie-browser-bg/i,
CSS:':host{background-color:transparent!important;background-image:none!important;}'
   +'main,[class*="surface"],[class*="Surface"],[class*="scrim"],[class*="Scrim"],'
   +'[class*="sheet"],[class*="Sheet"],[class*="paper"],[class*="Paper"]{'
   +'background-color:transparent!important;background-image:none!important;}',
_skipHost(el){
 const sig=((el.id||'')+' '+(typeof el.className==='string'?el.className:'')+' '+(el.tagName||'')).toLowerCase();
 if(ShadowFixer._SKIP.test(sig))return true;
 try{
  const r=el.getBoundingClientRect(),vw=innerWidth||360,vh=innerHeight||640;
  if(r.width<vw*0.4&&r.height<vh*0.4)return true;
 }catch(e){}
 return false;},
_inject(root){
 let walker;
 try{walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT,null,false);}catch(e){return;}
 let el=walker.nextNode();
 while(el){
  let sr=null;
  try{sr=el.shadowRoot;}catch(e){}
  if(sr&&!ShadowFixer._done.has(sr)){
   ShadowFixer._done.add(sr);
   if(!ShadowFixer._skipHost(el)){
    try{
     const s=document.createElement('style');
     s.textContent=ShadowFixer.CSS;
     sr.appendChild(s);
     ShadowFixer._injectedStyles.push(s);
    }catch(e){}
    ShadowFixer._inject(sr);
   }
  }
  el=walker.nextNode();
 }},
restore(){
 for(const s of ShadowFixer._injectedStyles){
  try{s.remove();}catch(e){}
 }
 ShadowFixer._injectedStyles=[];
 ShadowFixer._done=new WeakSet();
},
run(){
 try{
  if(CaptchaGuard.active)return;
  if(!Config.merge(Utils.getHost()).enabled)return;
  const now=Date.now();
  if(now-ShadowFixer._lastRun<2000)return;
  ShadowFixer._lastRun=now;
  ShadowFixer._inject(document);
 }catch(e){console.warn('[浏览器背景] Shadow DOM 修复失败',e);}
 }
};

const OverlayEnhancer={
_marked:new WeakSet(),_lastApplied:new WeakMap(),_keywordCache:new WeakMap(),_rafPending:false,_scanTimer:null,
_lastScan:0,_scanMinInterval:1500,
isExcludedElement(el){
 if(!el||!el.nodeType)return false;
if(el.closest&&el.closest('.art-video-player,.art-video,.art-layers,.art-controls,.art-settings,.art-contextmenu,.player-wrapper,.video-container,#player-viewport,#player-mount,#player-loader'))return true;
 if(el.closest&&el.closest('#header'))return true;
 if(el.id==='nav_new'||el.id==='shadow')return true;
 if(el.closest&&el.closest('#nav_new'))return true;
 if(el.closest&&el.closest('.nav_container'))return true;
 if(el.closest&&el.closest('.search-form,.search-form__form,#search-form,.search-result'))return true;
 const slot=el.getAttribute&&el.getAttribute('data-slot');
 if(slot&&slot.indexOf('sidebar')===0)return true;
 if(el.closest&&el.closest('#goTopBottom,#tbSettingsBtn,#tbSettingsPanel,.tb-settings-btn,.tb-settings-panel'))return true;
 const cl0=el.classList;
 if(cl0&&(cl0.contains('mask')||cl0.contains('overlay')||cl0.contains('shade')||cl0.contains('cover')||cl0.contains('veil'))){
  if(el.closest&&el.closest(
   '.slide-banner,#top-slide-banner,.banner-item,.banner-bg,.tempWrap,.list,'+
   '.swiper,.swiper-slide,.swiper-container,.swiper-wrapper,'+
   '.carousel,.carousel-item,.carousel-inner,'+
   '.slider,.slider-item,.slick-slide,.slick-list,'+
   '.thumb,.thumbnail,.card-thumb,.item-thumb,.app-thumb,'+
   '[class*="banner"],[class*="Banner"],[class*="slide"],[class*="Slide"],'+
   '[class*="swiper"],[class*="carousel"],[class*="slider"],[class*="thumbnail"]'
  ))return true;
 }
 const cl=el.classList;
 if(cl&&(cl.contains('tb-settings-btn')||cl.contains('tb-settings-panel')))return true;
 if(cl&&cl.contains('translate-ui'))return true;
 if(el.id==='tuPanel'||el.id==='tuBtn')return true;
 if(cl&&(cl.contains('GlobalNav')||cl.contains('UnderlineNav')||cl.contains('LocalNavigation')))return true;
 if(cl&&(cl.contains('apple-navbar')||cl.contains('segmented-control')))return true;
 if(cl&&cl.contains('mobile-bar'))return true;
 if(cl&&cl.contains('menu')&&cl.contains('only-mobile'))return true;
 if(typeof el.className==='string'&&(el.className.includes('UnderlineNav')||el.className.includes('GlobalNav')))return true;

if(el.closest&&el.closest('[class*="mfy_h-popup-module"],[class*="mfy_h-drawer-module"],[class*="e3-strong-cashier"],[class*="mfy_h-button-module"]'))return true;
if(el.matches&&el.matches('.ant-drawer,.ant-modal-wrap,.ant-drawer-content-wrapper,.ant-modal'))return true;
 try{if(el.matches&&el.matches(CAPTCHA_CSS_SELECTOR))return true;if(el.closest&&el.closest(CAPTCHA_CSS_SELECTOR))return true;}catch(e){}
 if(el.tagName==='IFRAME'){const s=el.src||'';if(s.includes('challenges.cloudflare.com')||s.includes('hcaptcha.com')||s.includes('recaptcha'))return true;}
 if(el.getAttribute&&el.getAttribute('role')==='menu'&&el.tagName==='DETAILS-MENU')return true;
 return false;},
visibleRect(el,st){
 if(!el||!st)return null;
 if(st.display==='none'||st.visibility==='hidden')return null;
 if(parseFloat(st.opacity||'1')<=0)return null;
 const r=el.getBoundingClientRect();
 if(r.width<=2||r.height<=2)return null;
 return r;},
getZIndex(st){const z=parseInt(st.zIndex||'0',10);return Number.isFinite(z)?z:0;},
hasOverlayKeyword(el){
 const sig=String(el.className||'')+'|'+(el.id||'')+'|'+((el.getAttribute&&el.getAttribute('role'))||'');
 const cached=OverlayEnhancer._keywordCache.get(el);
 if(cached&&cached.sig===sig)return cached.value;
 const txt=(String(el.className||'')+' '+(el.id||'')).toLowerCase();
 const role=((el.getAttribute&&el.getAttribute('role'))||'').toLowerCase();
 const r=/overlay|backdrop|mask|modal|drawer|popup|dialog|sheet|menu|popover|sidebar|side-nav|side-panel|nav-panel|offcanvas|slide-panel|flyout|panel|typeahead|autocomplete|search-result|search-results/.test(txt)||['listbox','menu','dialog','tooltip','grid','alertdialog'].includes(role);
 OverlayEnhancer._keywordCache.set(el,{sig,value:r});
 return r;},
hasOverlayBg(st){const bg=st.backgroundColor||'';return bg.includes('rgb')||(st.backdropFilter&&st.backdropFilter!=='none')||(st.webkitBackdropFilter&&st.webkitBackdropFilter!=='none');},
htmlBodyLocked(){
 if(!document.body)return false;
 const hs=getComputedStyle(document.documentElement),bs=getComputedStyle(document.body);
 const hc=(document.documentElement.className||'').toLowerCase(),bc=(document.body.className||'').toLowerCase();
 return ['modal-open','drawer-open','overflow-hidden','no-scroll','popup-open','dialog-open'].some(k=>hc.includes(k)||bc.includes(k))||hs.overflow==='hidden'||hs.overflowY==='hidden'||bs.overflow==='hidden'||bs.overflowY==='hidden';},
isLightBg(bg){if(!bg||!bg.includes('rgb'))return false;const n=bg.match(/\d+(\.\d+)?/g);return n&&n.length>=3&&(parseFloat(n[0])+parseFloat(n[1])+parseFloat(n[2]))/3>180;},
findLikelyOverlays(){
 if(!document.body)return [];
 const floatEl=document.getElementById(FLOAT_ID),out=[],vw=innerWidth,vh=innerHeight;
 const all=document.body.getElementsByTagName('*');
 const len=all.length;
 for(let i=0;i<len;i++){
  const el=all[i];
  if(floatEl&&(el===floatEl||floatEl.contains(el)))continue;
  if(OverlayEnhancer.isExcludedElement(el))continue;
  const st=getComputedStyle(el),pos=st.position;
  if(pos!=='fixed'&&pos!=='absolute')continue;
  const r=OverlayEnhancer.visibleRect(el,st);
  if(!r)continue;
  if(r.width<30||r.height<30)continue;
  const z=OverlayEnhancer.getZIndex(st);
  let matched=false;
  if(OverlayEnhancer.hasOverlayKeyword(el)&&(pos==='fixed'||pos==='absolute')){if(r.width>40&&r.height>20)matched=true;}
  if(!matched&&pos==='fixed'&&z>=1){if(r.width>=vw*.12&&r.height>=vh*.25)matched=true;}
  if(!matched&&pos==='absolute'&&z>=20&&OverlayEnhancer.hasOverlayBg(st)){if(r.width>=vw*.15&&r.height>=vh*.15)matched=true;}
  if(matched)out.push({el,useWhite:OverlayEnhancer.isLightBg(st.backgroundColor||''),pointerNone:st.pointerEvents==='none'});
 }
 return OverlayEnhancer.dedupe(out);},
dedupe(arr){const out=[];for(const it of arr){let skip=false;for(const k of out){if(k.el.contains(it.el)){skip=true;break;}}if(!skip)out.push(it);}return out;},
write(item,blur,alpha){
 const el=item.el,gf=LGGC.filter(blur);
 setImp(el,'backdrop-filter',gf);
 setImp(el,'-webkit-backdrop-filter',gf);
 setImp(el,'background-color',
   item.useWhite?`rgba(${LGGC.bgLight},${alpha})`:`rgba(${LGGC.bgDark},${alpha})`);
 setImp(el,'box-shadow',LGGC.shadow);

 try{
  const r=el.getBoundingClientRect();
  const vw=innerWidth||360, vh=innerHeight||640;
  const isFullscreen = r.width >= vw*0.98 && r.height >= vh*0.98;
  const cur = parseFloat(getComputedStyle(el).borderRadius) || 0;
  if(!isFullscreen && cur < 8){
   setImp(el,'border-radius',LGGC.overlayRadius);
   const ov = getComputedStyle(el).overflow;
   if(!el.style.getPropertyValue('overflow') || ov === 'visible'){
    setImp(el,'overflow','hidden');
   }
  }
 }catch(e){}
 
 if(item.pointerNone)setImp(el,'pointer-events','auto');
 OverlayEnhancer._marked.add(el);
 OverlayEnhancer._lastApplied.set(el,{blur,alpha});},
_run(force){
 if(!document.body||CaptchaGuard.active)return;
 if(!Config.merge(Utils.getHost()).enabled)return;
 const {blur,alpha}=Config.getEffectiveOverlayValues(); if(!force&&blur<=0&&alpha<=0)return;
 const list=OverlayEnhancer.findLikelyOverlays();
 if(!force&&!list.length&&!OverlayEnhancer.htmlBodyLocked())return;
 const fe=FloatPanel.node||document.getElementById(FLOAT_ID);
 for(const it of list){
  if(fe&&(it.el===fe||fe.contains(it.el)))continue;
  if(!force){const p=OverlayEnhancer._lastApplied.get(it.el)||{};if(p.blur===blur&&p.alpha===alpha)continue;}
  OverlayEnhancer.write(it,blur,alpha);}},
apply(){
 const now=Date.now();
 if(now-OverlayEnhancer._lastScan<OverlayEnhancer._scanMinInterval)return;
 OverlayEnhancer._lastScan=now;
 OverlayEnhancer._run(false);},
force(){OverlayEnhancer._run(true);},
request(urgent){
 if(OverlayEnhancer._rafPending||CaptchaGuard.active)return;
 OverlayEnhancer._rafPending=true;
 requestAnimationFrame(()=>{
  OverlayEnhancer._rafPending=false;
  if(urgent)OverlayEnhancer._lastScan=0;
  OverlayEnhancer.apply();
 });
},
stopScanTimer(){if(OverlayEnhancer._scanTimer){clearInterval(OverlayEnhancer._scanTimer);OverlayEnhancer._scanTimer=null;}},
startScanTimer(){
 OverlayEnhancer.stopScanTimer();
 if(document.hidden)return;
 OverlayEnhancer._scanTimer=setInterval(()=>{
  CaptchaGuard.throttledCheck();
  SiteAdapters.stripXHeaderBlur();
  ShadowFixer.run();
  const cfg=Config.merge(Utils.getHost()),ov=Config.getEffectiveOverlayValues();
  if(cfg.enabled&&!CaptchaGuard.active&&(ov.blur>0||ov.alpha>0))OverlayEnhancer.apply();},3000);}
};
const HamburgerFixer={
_last:0,
fix(force){
 const now=Date.now();
 if(!force&&now-HamburgerFixer._last<500)return;
 HamburgerFixer._last=now;
 try{
  if(typeof CaptchaGuard!=='undefined'&&CaptchaGuard.active)return;
  if(!Config.merge(Utils.getHost()).enabled)return;
 }catch(e){return;}
 if(/(^|\.)apkpure\.com$/.test(Utils.getHost()))return;
 let btns;
 try{
  btns=document.querySelectorAll(
   'button.navbar-toggle,'+
   'div.navbar-burger,div.burger,[class*="navbar-burger"],'+
   'button[aria-label*="菜单"],button[aria-label*="导航"],'+
   'button[aria-label*="menu"],button[aria-label*="Menu"],'+
   'button[aria-label*="Toggle"],button[aria-label*="toggle"],'+
   'a.menu.only-mobile'
  );
 }catch(e){return;}
 for(const btn of btns){
  if(!btn||!btn.style)continue;
  if(btn.id&&/^vie-browser-bg/.test(btn.id))continue;
  if(btn.id==='nav_new'||btn.id==='menu_btn')continue;
  if(btn.closest&&btn.closest('#nav_new'))continue;
  if(btn.closest&&btn.closest('#header'))continue;

  try{
   if(btn.getAttribute('role')==='combobox')continue;
   if(btn.getAttribute('data-slot')==='select-trigger')continue;
   const ac=btn.getAttribute('aria-controls')||'';
   if(/select|listbox|combobox|dropdown/i.test(ac))continue;
  }catch(e){}

  // ===== 排序/方向切换按钮（如 Lucky 的 #order.order-toggle）：保留玻璃胶囊外观，但绝不覆盖 background-image，让箭头保留 =====
  const isSortBtn = btn.id==='order' || btn.name==='order' ||
    (btn.classList&&btn.classList.contains('order-toggle')) ||
    /sort|order|排序|方向|升序|降序/i.test(((btn.getAttribute&&btn.getAttribute('aria-label'))||'')+' '+((btn.getAttribute&&btn.getAttribute('title'))||''));
  if(isSortBtn){
   try{
    setImp(btn,'background-color','rgba(255,255,255,.10)');
    setImp(btn,'backdrop-filter','blur(16px) saturate(130%)');
    setImp(btn,'-webkit-backdrop-filter','blur(16px) saturate(130%)');
    setImp(btn,'border','1px solid rgba(255,255,255,.30)');
    setImp(btn,'border-color','rgba(255,255,255,.30)');
    setImp(btn,'border-radius','9999px');
    setImp(btn,'box-shadow',LGGC.shadow);
    setImp(btn,'isolation','isolate');
    setImp(btn,'transform','translateZ(0)');
    setImp(btn,'cursor','pointer');
    // 注意：不写 background / background-image:none，箭头才留得住
   }catch(e){}
   continue;
  }

  const clazz = (typeof btn.className === 'string' ? btn.className : '').toLowerCase();
  const idStr = (btn.id || '').toLowerCase();
  if (clazz.includes('mask') || clazz.includes('overlay') || clazz.includes('backdrop') || clazz.includes('drawer') ||
      idStr.includes('mask') || idStr.includes('overlay') || idStr.includes('backdrop') || idStr.includes('drawer')) {
      continue;
  }

  const rect = btn.getBoundingClientRect();
  const vw = window.innerWidth || document.documentElement.clientWidth || 360;
  const vh = window.innerHeight || document.documentElement.clientHeight || 640;

  if (rect.width > vw * 0.8 || rect.height > vh * 0.8) {
      continue;
  }

  try{
   setImp(btn,'background','rgba(255,255,255,.10)');
   setImp(btn,'background-color','rgba(255,255,255,.10)');
   setImp(btn,'background-image','none');
   setImp(btn,'backdrop-filter','blur(16px) saturate(130%)');
   setImp(btn,'-webkit-backdrop-filter','blur(16px) saturate(130%)');
   setImp(btn,'border','1px solid rgba(255,255,255,.30)');
   setImp(btn,'border-color','rgba(255,255,255,.30)');
   setImp(btn,'border-radius','9999px');
   setImp(btn,'box-shadow',LGGC.shadow);
   setImp(btn,'isolation','isolate');
   setImp(btn,'transform','translateZ(0)');
   setImp(btn,'cursor','pointer');

   const isMobileMenu = btn.tagName==='A'&&btn.classList&&btn.classList.contains('only-mobile');
   const lineColor = isMobileMenu ? '#333' : 'currentColor';
   const spans=btn.querySelectorAll('span');
   for(const sp of spans){
    if(sp.children.length>0)continue;
    if(sp.classList.contains('sr-only'))continue;
    setImp(sp,'display','block');
    setImp(sp,'background-color',lineColor);
    setImp(sp,'background-image','none');
    setImp(sp,'box-shadow','none');
    setImp(sp,'opacity','1');
    setImp(sp,'visibility','visible');
   }
  }catch(e){}
 }
}
};

const AdmSearchFixer={
_bound:false,_last:0,
clearEl(el){
 if(!el||!el.style)return;
 try{
  setImp(el,'outline','0 none transparent');
  setImp(el,'outline-width','0');
  setImp(el,'outline-style','none');
  setImp(el,'outline-color','transparent');
  setImp(el,'outline-offset','0');
  setImp(el,'-webkit-focus-ring-color','transparent');
  setImp(el,'-webkit-tap-highlight-color','transparent');
  setImp(el,'box-shadow','none');
  setImp(el,'-webkit-box-shadow','none');
  setImp(el,'border-color','transparent');
 }catch(e){}
},
clearBox(box){
 if(!box||!box.style)return;
 try{
  setImp(box,'outline','0 none transparent');
  setImp(box,'-webkit-focus-ring-color','transparent');
  setImp(box,'border-width','0');
  setImp(box,'border-style','none');
  setImp(box,'border-color','transparent');
 }catch(e){}
},
fix(){
 try{
  if(typeof CaptchaGuard!=='undefined'&&CaptchaGuard.active)return;
  if(!Config.merge(Utils.getHost()).enabled)return;
 }catch(e){return;}
 const now=Date.now();
 if(now-AdmSearchFixer._last<300)return;
 AdmSearchFixer._last=now;
 document.querySelectorAll('.adm-search-bar-input-box').forEach(box=>{
  AdmSearchFixer.clearBox(box);
  box.querySelectorAll('.adm-input,.adm-input-element,input').forEach(AdmSearchFixer.clearEl);
 });
},
bind(){
 if(AdmSearchFixer._bound)return;
 AdmSearchFixer._bound=true;
 const onFocus=e=>{
  try{
   if(typeof CaptchaGuard!=='undefined'&&CaptchaGuard.active)return;
   if(!Config.merge(Utils.getHost()).enabled)return;
  }catch(err){return;}
  const t=e.target;
  if(!t||!t.classList)return;
  if(t.classList.contains('adm-input-element')||t.classList.contains('adm-input')){
   AdmSearchFixer.clearEl(t);
   const box=t.closest?t.closest('.adm-search-bar-input-box'):null;
   if(box)AdmSearchFixer.clearBox(box);
  }
 };
 document.addEventListener('focusin',onFocus,true);
 document.addEventListener('focus',onFocus,true);
},
init(){AdmSearchFixer.bind();AdmSearchFixer.fix();}
};
const ImageTools={
	
compress(dataUrl,target,cb){
 const img=new Image();
 img.onload=function(){
  let w=img.width,h=img.height;
  if(w>MAX_IMAGE_WIDTH||h>MAX_IMAGE_HEIGHT){const r=Math.min(MAX_IMAGE_WIDTH/w,MAX_IMAGE_HEIGHT/h);w=Math.round(w*r);h=Math.round(h*r);}
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');
  ctx.drawImage(img,0,0,w,h);

  let hasAlpha=false;
  try{
   const d=ctx.getImageData(0,0,w,h).data;
   for(let i=3;i<d.length;i+=4){if(d[i]<250){hasAlpha=true;break;}}
  }catch(e){
   hasAlpha=/^data:image\/(png|webp|gif|svg)/i.test(dataUrl);
  }
  // 优先尝试 WebP（含 Alpha 时也优先；不支持则回退）
  const webpTest=c.toDataURL('image/webp',0.9);
  const webpSupported=webpTest.indexOf('data:image/webp')===0;
  let format;
  if(webpSupported){
   format='image/webp';
  }else if(hasAlpha){
   format='image/png';
  }else{
   format='image/jpeg';
  }
  let q=.9,res=dataUrl,att=0;
  const tryC=()=>{
   if(format==='image/png')res=c.toDataURL('image/png');
   else res=c.toDataURL(format,q);
   att++;
   if(format!=='image/png'&&res.length>target&&q>.2&&att<10){q-=.05;setTimeout(tryC,10);}
   else cb(res);
  };
  tryC();};
 img.onerror=function(){cb(null);};
 img.src=dataUrl;},
pickLocal(cb){
 const input=document.createElement('input');input.type='file';input.accept='image/*';
 input.addEventListener('change',()=>{
  const file=input.files&&input.files[0];if(!file)return;
  if(file.size>MAX_FILE_SIZE){alert('图片过大（最大 15MB）');return;}
  const name=file.name,reader=new FileReader();
  reader.onload=async function(){
   const res=String(reader.result||'');
   if(!res.startsWith('data:image/')){alert('读取失败');return;}
   const isWebP=file.type==='image/webp'||res.startsWith('data:image/webp');
   let data=res;
   if(!isWebP&&res.length>COMPRESS_THRESHOLD){
    const c=await new Promise(r=>ImageTools.compress(res,COMPRESS_TARGET,r));
    if(c){alert(`已压缩：${Math.round(res.length/1024)}KB → ${Math.round(c.length/1024)}KB`);data=c;}}
   const mm=data.match(/^data:image\/([a-zA-Z0-9+.-]+)[;,]/);
   let saveName=name;
   if(mm){
    const dataExt=mm[1].toLowerCase().replace('jpeg','jpg');
    const dotIdx=name.lastIndexOf('.');
    const curExt=dotIdx>-1?name.slice(dotIdx+1).toLowerCase().replace('jpeg','jpg'):'';
    if(curExt!==dataExt){
     saveName=(dotIdx>-1?name.slice(0,dotIdx):name)+'.'+dataExt;
    }
   }
   const ck=await ImageStore.store(data,null,saveName);
   if(ck)cb(ImageStore.buildCacheKeyUrl(ck),file,ck);else alert('图片存储失败');};
  reader.readAsDataURL(file);});
 input.click();},
_fetchFallback(url,resolve,reject){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
 fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal}).then(resp=>{
  clearTimeout(timer);
  if(!resp.ok)throw new Error('HTTP '+resp.status);
  return resp.arrayBuffer().then(ab=>{
   const ct=resp.headers.get('content-type')||'',ext=ct.split(';')[0].trim().split('/').pop()||'jpeg';
   resolve({data:new Uint8Array(ab),ext});});
 }).catch(e=>{clearTimeout(timer);reject(new Error('下载失败: '+(e.message||e)));});},
fetchAsUint8(url){
 url=Utils.toAbsoluteUrl(url);
 return new Promise((resolve,reject)=>{
  if(typeof GM_xmlhttpRequest!=='function'){ImageTools._fetchFallback(url,resolve,reject);return;}
  let settled=false;
  const timer=setTimeout(()=>{if(!settled){settled=true;ImageTools._fetchFallback(url,resolve,reject);}},15000);
  const fb=()=>{if(!settled){clearTimeout(timer);settled=true;ImageTools._fetchFallback(url,resolve,reject);}};
  try{
   GM_xmlhttpRequest({
    method:'GET',url,responseType:'arraybuffer',timeout:30000,headers:{'Referer':''},anonymous:true,
    onload(res){
     if(settled)return;clearTimeout(timer);settled=true;
     if(res.status>=200&&res.status<300){
      try{
       const rd=res.response;
       if(rd instanceof ArrayBuffer){
        const hdr=String(res.responseHeaders||''),mm=hdr.match(/content-type:\s*([^\r\n;]+)/i),mime=mm?mm[1].trim():'image/jpeg';
        resolve({data:new Uint8Array(rd),ext:mime.split('/').pop().replace('jpeg','jpg')});
       }else ImageTools._fetchFallback(url,resolve,reject);
      }catch(e){ImageTools._fetchFallback(url,resolve,reject);}
     }else reject(new Error('HTTP '+res.status));},
    onerror:fb,ontimeout:fb});
  }catch(e){fb();}});}
};
const Zip=(function(){
const TBL=new Uint32Array(256);
for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);TBL[i]=c>>>0;}
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=TBL[(c^u[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
async function pipe(stream,data){
 const w=stream.writable.getWriter();w.write(data);w.close();
 const r=stream.readable.getReader(),chunks=[];
 while(true){const{value,done}=await r.read();if(done)break;chunks.push(value);}
 let tl=0;chunks.forEach(c=>tl+=c.length);
 const out=new Uint8Array(tl);let off=0;
 chunks.forEach(c=>{out.set(c,off);off+=c.length;});
 return out;}
const deflateRaw=d=> (typeof CompressionStream!=='undefined')
 ? pipe(new CompressionStream('deflate-raw'),d)
 : Promise.resolve(d);
const inflateRaw=d=> (typeof DecompressionStream!=='undefined')
 ? pipe(new DecompressionStream('deflate-raw'),d)
 : Promise.reject(new Error('当前浏览器版本过低，不支持 ZIP 解压（需 Chrome 113+/Firefox 113+/Safari 16.4+）'));
async function compressSmart(d){
 if(d.length<128||typeof CompressionStream==='undefined')return{compressed:d,method:0};
 try{const x=await deflateRaw(d);return x.length<d.length?{compressed:x,method:8}:{compressed:d,method:0};}
 catch(e){console.warn('[浏览器背景] 图片压缩失败，使用原始数据存储',e);return{compressed:d,method:0};}
}
const wU16=(v,o,n)=>v.setUint16(o,n,true),wU32=(v,o,n)=>v.setUint32(o,n,true);
const FLAG_UTF8=0x0800;
async function build(entries){
 const ps=[];
 for(const e of entries){
  const nb=new TextEncoder().encode(e.name),crc=crc32(e.data);
  const{compressed,method}=await compressSmart(e.data);
  ps.push({nb,os:e.data.length,cs:compressed.length,compressed,crc,method});}
 let ts=0;ps.forEach(p=>ts+=30+p.nb.length+p.cs);
 const cds=ts;ps.forEach(p=>ts+=46+p.nb.length);
 const cdSz=ts-cds;ts+=22;
 const buf=new ArrayBuffer(ts),vw=new DataView(buf),u8=new Uint8Array(buf);
 let off=0;const lo=[];
 for(const p of ps){
  lo.push(off);
  wU32(vw,off,0x04034b50);wU16(vw,off+4,20);wU16(vw,off+6,FLAG_UTF8);wU16(vw,off+8,p.method);
  wU16(vw,off+10,0);wU16(vw,off+12,0);wU32(vw,off+14,p.crc);wU32(vw,off+18,p.cs);
  wU32(vw,off+22,p.os);wU16(vw,off+26,p.nb.length);wU16(vw,off+28,0);
  u8.set(p.nb,off+30);u8.set(p.compressed,off+30+p.nb.length);
  off+=30+p.nb.length+p.cs;}
 for(let i=0;i<ps.length;i++){
  const p=ps[i];
  wU32(vw,off,0x02014b50);wU16(vw,off+4,20);wU16(vw,off+6,20);wU16(vw,off+8,FLAG_UTF8);
  wU16(vw,off+10,p.method);wU16(vw,off+12,0);wU16(vw,off+14,0);wU32(vw,off+16,p.crc);
  wU32(vw,off+20,p.cs);wU32(vw,off+24,p.os);wU16(vw,off+28,p.nb.length);wU16(vw,off+30,0);
  wU16(vw,off+32,0);wU16(vw,off+34,0);wU16(vw,off+36,0);wU32(vw,off+38,0);wU32(vw,off+42,lo[i]);
  u8.set(p.nb,off+46);
  off+=46+p.nb.length;}
 wU32(vw,off,0x06054b50);wU16(vw,off+4,0);wU16(vw,off+6,0);
 wU16(vw,off+8,ps.length);wU16(vw,off+10,ps.length);
 wU32(vw,off+12,cdSz);wU32(vw,off+16,cds);wU16(vw,off+20,0);
 return new Uint8Array(buf);}
async function parse(zip){
 const vw=new DataView(zip.buffer,zip.byteOffset,zip.byteLength),out={};
 let pos=0;
 while(pos+30<=zip.length){
  if(vw.getUint32(pos,true)!==0x04034b50)break;
  const method=vw.getUint16(pos+8,true),cs=vw.getUint32(pos+18,true),nl=vw.getUint16(pos+26,true),el=vw.getUint16(pos+28,true);
  const name=new TextDecoder('utf-8').decode(zip.slice(pos+30,pos+30+nl));
  const ds=pos+30+nl+el,cd=zip.slice(ds,ds+cs);
  if(name.endsWith('/')){pos=ds+cs;continue;}
  let fd;
  try{fd=method===0?cd:method===8?await inflateRaw(cd):null;}catch(e){fd=null;}
  if(fd)out[name]=fd;
  pos=ds+cs;}
 return out;}
return{build,parse};
})();

const ImportExport={
async exportZip(){
 try{
  const scm=JSON.parse(JSON.stringify(Config.getSiteMap())),gUrl=Store.get(KEYS.url,DEFAULTS.url);
  let gFile='',gData=null,gRemote='';
  if(ImageStore.isCacheKey(gUrl)){
   const ck=ImageStore.extractCacheKey(gUrl),o=ImageStore.getOriginalFilename(ck);
   gFile='global_local.'+(o?Utils.getExtFromFilename(o):'jpg');
   gData=await ImageStore.readBytes(ck);
  }else if(Utils.isDataImageUrl(gUrl)){
   gFile='global_local.'+Utils.guessExt(gUrl);gData=Utils.dataUrlToUint8Array(gUrl);
  }else if(gUrl){
   gRemote=Utils.toAbsoluteUrl(gUrl);
   try{const{data,ext}=await ImageTools.fetchAsUint8(gRemote);gFile='global_remote.'+ext;gData=data;}
   catch(e){alert('⚠️ 全局远程图片下载失败：'+e.message);}}
  const entries=[];
  if(gData&&gFile)entries.push({name:'images/'+gFile,data:gData});
  let frc=0,flc=0;const fru=[],fls=[];
  for(const h in scm){
   const url=scm[h].url;if(!url)continue;
   let fn=null;
   if(ImageStore.isCacheKey(url)){
    const ck=ImageStore.extractCacheKey(url),o=ImageStore.getOriginalFilename(ck);
    fn='site_'+Utils.simpleHash(h)+'_local.'+(o?Utils.getExtFromFilename(o):'jpg');
    const id=await ImageStore.readBytes(ck);
    if(id)entries.push({name:'images/'+fn,data:id});else{flc++;fls.push(h);}
   }else if(Utils.isDataImageUrl(url)){
    fn='site_'+Utils.simpleHash(h)+'_local.'+Utils.guessExt(url);
    entries.push({name:'images/'+fn,data:Utils.dataUrlToUint8Array(url)});
   }else{
    const au=Utils.toAbsoluteUrl(url);scm[h].remoteUrl=au;
    try{const{data,ext}=await ImageTools.fetchAsUint8(au);fn='site_'+Utils.simpleHash(h)+'_remote.'+ext;entries.push({name:'images/'+fn,data});}
    catch(e){frc++;fru.push(au);}}
   scm[h].url=fn||'';}
  const cfg={version:CONFIG_VERSION,exportedAt:new Date().toISOString(),
   global:{url:gFile||'',remoteUrl:gRemote,
    theme:Store.get(KEYS.theme,DEFAULTS.theme),opacity:Store.get(KEYS.opacity,DEFAULTS.opacity),
    blur:Store.get(KEYS.blur,DEFAULTS.blur),enabled:Store.get(KEYS.enabled,DEFAULTS.enabled),
    floatVisible:Store.get(KEYS.floatVisible,DEFAULTS.floatVisible),listMode:Store.get(KEYS.listMode,DEFAULTS.listMode),
    floatPos:Utils.safeJSONParse(Store.get(KEYS.floatPos,JSON.stringify(DEFAULTS.floatPos)),DEFAULTS.floatPos),
    nativeElementBlur:Store.get(KEYS.nativeElementBlur,DEFAULTS.nativeElementBlur),
    overlayBlur:Store.get(KEYS.overlayBlur,DEFAULTS.overlayBlur),
    overlayAlpha:Store.get(KEYS.overlayAlpha,DEFAULTS.overlayAlpha)},
   siteList:Config.getList(),siteConfigMap:scm};
  entries.push({name:'config.json',data:new TextEncoder().encode(JSON.stringify(cfg,null,2))});
  const zipped=await Zip.build(entries),bu=URL.createObjectURL(new Blob([zipped],{type:'application/zip'}));
  const a=document.createElement('a');a.href=bu;a.download='浏览器背景_'+new Date().toISOString().slice(0,10)+'.zip';a.style.display='none';
  document.body.appendChild(a);a.click();
  setTimeout(()=>{try{a.remove();}catch(e){}URL.revokeObjectURL(bu);},1000);
  if(frc>0||flc>0){
   let msg='⚠️ 导出完成，但有问题：\n\n';
   if(frc>0){msg+=`【${frc} 张远程图下载失败】\n`;fru.forEach(u=>msg+=`- ${u}\n`);}
   if(flc>0){msg+=`【${flc} 个本地图读取失败】\n`;fls.forEach(h=>msg+=`- ${h}\n`);}
   alert(msg);}
 }catch(e){alert('导出失败：'+e.message);}},
async importZip(){
 const input=document.createElement('input');input.type='file';input.accept='.zip,application/zip';
 input.addEventListener('change',async()=>{
  const file=input.files&&input.files[0];if(!file)return;
  try{
   const uz=await Zip.parse(new Uint8Array(await file.arrayBuffer()));
   if(!uz['config.json'])throw new Error('缺少 config.json');
   const cd=JSON.parse(new TextDecoder().decode(uz['config.json']));
   if(!cd||typeof cd!=='object')throw new Error('config.json 格式无效');
   if(!cd.global||typeof cd.global!=='object')throw new Error('config.json 缺少 global 字段');
   const ik={};
   const MM={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml'};
   for(const p in uz){
    if(p.startsWith('images/')&&p!=='images/'){
     const fn=p.replace('images/',''),ext=fn.split('.').pop().toLowerCase();
     const k=await ImageStore.store(Utils.uint8ArrayToDataUrl(uz[p],MM[ext]||'image/jpeg'),null,fn);
     if(k)ik[fn]=ImageStore.buildCacheKeyUrl(k);}}
   const gr=(cd.global&&cd.global.remoteUrl)||'',gl=cd.global.url,gc=(gl&&ik[gl])?ik[gl]:'';
   cd.global.url=gc||gr||DEFAULTS.url;
   if(cd.siteConfigMap){
    for(const h in cd.siteConfigMap){
     const sc=cd.siteConfigMap[h],sr=sc.remoteUrl||'',sl=sc.url||'',sk=(sl&&ik[sl])?ik[sl]:'';
     if(sk)sc.url=sk;else if(sr)sc.url=sr;else delete sc.url;
     delete sc.remoteUrl;}}
   ImportExport.applyImported(cd);alert('导入成功：'+file.name);
  }catch(e){alert('导入失败：'+e.message);}});
 input.click();},
applyImported(data){
 Config.invalidate();
 const M={url:KEYS.url,theme:KEYS.theme,opacity:KEYS.opacity,blur:KEYS.blur,enabled:KEYS.enabled,floatVisible:KEYS.floatVisible,listMode:KEYS.listMode,floatPos:KEYS.floatPos,nativeElementBlur:KEYS.nativeElementBlur,overlayBlur:KEYS.overlayBlur,overlayAlpha:KEYS.overlayAlpha};
 if(data.global)Object.keys(M).forEach(k=>{if(k in data.global)Store.set(M[k],k==='floatPos'?JSON.stringify(data.global[k]):data.global[k]);});
 if(Array.isArray(data.siteList))Config.setList(data.siteList);
 if(data.siteConfigMap&&typeof data.siteConfigMap==='object')Config.setSiteMap(data.siteConfigMap);
 LivePreview.clear();Config.invalidate();StyleManager.applyAgain();}
};
const SHADOW_CSS=`*{box-sizing:border-box;margin:0;padding:0;}
#toggle{width:46px;height:46px;line-height:46px;text-align:center;border-radius:50%;background-color:rgba(30,42,34,.34);background-image:linear-gradient(180deg,rgba(152,221,152,.22),rgba(152,221,152,.08) 55%,rgba(255,255,255,0) 70%);backdrop-filter:blur(9px) saturate(150%);-webkit-backdrop-filter:blur(9px) saturate(150%);border:1px double rgba(152,221,152,.38);color:#fff;font-size:14px;cursor:pointer;box-shadow:inset 1.5px -1.5px 1px -1px rgba(255,255,255,.85),inset -1.5px 1.5px 1px -1px rgba(255,255,255,.8),inset 0 0 3px rgba(15,23,42,.35),inset 0 0 12px rgba(152,221,152,.22),0 16px 32px rgba(15,23,42,.28);font-family:sans-serif;user-select:none;transform:translateZ(0);isolation:isolate;}
#toggle:hover{background-color:rgba(40,58,46,.5);}
#panel{position:absolute;bottom:54px;right:0;width:280px;padding:12px;border-radius:12px;background-color:rgba(0,0,0,.88);color:#f0f0f0;font-size:12px;font-family:sans-serif;box-shadow:0 4px 20px rgba(0,0,0,.5);display:none;max-height:70vh;overflow-y:auto;overflow-x:hidden;}
#panel .row{margin-bottom:8px;}
#panel .lab{font-size:11px;margin-bottom:3px;color:#ccc;}
#panel input[type="range"]{width:100%;-webkit-appearance:none;appearance:none;height:6px;background:linear-gradient(to right,#98DD98 var(--rp,0%),rgba(255,255,255,.18) var(--rp,0%));outline:none;opacity:.9;border-radius:3px;}
#panel input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;background:#7DD87D;cursor:pointer;border-radius:50%;border:2px solid rgba(255,255,255,.55);box-shadow:inset 1px -1px 1px -1px rgba(255,255,255,.9),inset -1px 1px 1px -1px rgba(255,255,255,.7),0 2px 6px rgba(0,0,0,.45);}
#panel input[type="range"]::-moz-range-thumb{width:14px;height:14px;background:#7DD87D;cursor:pointer;border-radius:50%;border:2px solid rgba(255,255,255,.55);box-shadow:inset 1px -1px 1px -1px rgba(255,255,255,.9),0 2px 6px rgba(0,0,0,.45);}
#panel input[type="text"]{width:100%;padding:5px 7px;border-radius:8px;background-color:rgba(255,255,255,.1);backdrop-filter:blur(6px) saturate(150%);-webkit-backdrop-filter:blur(6px) saturate(150%);color:#f0f0f0;font-size:11px;border:1px double rgba(255,255,255,.18);outline:none;box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.45),inset -1.2px 1.2px 1px -1px rgba(255,255,255,.38),0 4px 10px rgba(15,23,42,.16);transform:translateZ(0);}
#panel input[type="text"]:focus{border-color:rgba(155,219,155,.6);box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.5),0 0 0 2px rgba(155,219,155,.18),0 4px 10px rgba(15,23,42,.16);}
.btns{display:flex;gap:6px;margin-top:8px;}
.btns button{flex:1;border:1px double rgba(255,255,255,.18);border-radius:10px;padding:7px 8px;background-color:rgba(255,255,255,.1);backdrop-filter:blur(6px) saturate(150%);-webkit-backdrop-filter:blur(6px) saturate(150%);color:#f0f0f0;cursor:pointer;font-size:11px;transition:background-color .2s,box-shadow .2s;white-space:nowrap;box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.5),inset -1.2px 1.2px 1px -1px rgba(255,255,255,.42),0 6px 14px rgba(15,23,42,.18);transform:translateZ(0);}
.btns button:hover{background-color:rgba(255,255,255,.22);}
.btn-primary button{background:rgba(155,219,155,.35);font-weight:bold;}
.btn-primary button:hover{background:rgba(155,219,155,.55);}
.btn-danger button{background:rgba(255,100,100,.35);}
.btn-danger button:hover{background:rgba(255,100,100,.55);}
.btn-export button{background:rgba(100,180,255,.35);}
.btn-export button:hover{background:rgba(100,180,255,.55);}
.divider{border:none;border-top:1px solid rgba(255,255,255,.1);margin:10px 0 8px;}
.stitle{font-size:10px;color:rgba(255,255,255,.45);margin-bottom:6px;text-transform:uppercase;letter-spacing:1px;}
.theme-btns{display:flex;gap:4px;margin-top:3px;}
.theme-btns button{flex:1;padding:5px 2px;font-size:11px;border:1px double rgba(255,255,255,.18);border-radius:8px;background-color:rgba(255,255,255,.08);backdrop-filter:blur(6px) saturate(150%);-webkit-backdrop-filter:blur(6px) saturate(150%);color:#f0f0f0;cursor:pointer;transition:all .2s;text-align:center;white-space:nowrap;box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.45),inset -1.2px 1.2px 1px -1px rgba(255,255,255,.35),0 6px 14px rgba(15,23,42,.16);transform:translateZ(0);}
.theme-btns button:hover{background-color:rgba(255,255,255,.2);}
.theme-btns button.active{border-color:rgba(155,219,155,.6);background-color:rgba(155,219,155,.22);box-shadow:inset 1.2px -1.2px 1px -1px rgba(255,255,255,.55),inset -1.2px 1.2px 1px -1px rgba(255,255,255,.4),0 0 12px rgba(155,219,155,.28),0 6px 14px rgba(15,23,42,.16);}
.theme-txt{font-size:10px;color:rgba(255,255,255,.55);}
#panel::-webkit-scrollbar{width:4px;}
#panel::-webkit-scrollbar-track{background:transparent;}
#panel::-webkit-scrollbar-thumb{background:rgba(255,255,255,.2);border-radius:2px;}`;
const FloatPanel={
node:null,shouldExist:false,closePanel:null,
create(){
 const host=Utils.getHost(),cfg=Config.merge(host);
 if(!cfg.floatVisible){FloatPanel.shouldExist=false;return;}
 const ex=FloatPanel.node||document.getElementById(FLOAT_ID);
 if(ex&&(document.documentElement.contains(ex)||(document.body&&document.body.contains(ex)))){
  FloatPanel.shouldExist=true;FloatPanel.node=ex;FloatPanel.fixPosition(ex);return;}
 if(ex){try{ex.remove();}catch(e){}}
 const pos=Utils.safePos(cfg.floatPos),box=document.createElement('div');
 box.id=FLOAT_ID;
 box.style.cssText=['position:fixed','z-index:2147483647','width:46px','height:auto','display:block','visibility:visible','pointer-events:auto','font-family:sans-serif','user-select:none','right:'+pos.right+'px','bottom:'+pos.bottom+'px'].join('!important;')+'!important';
 const shadow=box.attachShadow({mode:'closed'});
 const st=document.createElement('style');st.textContent=SHADOW_CSS;shadow.appendChild(st);
 const toggle=document.createElement('div');
 toggle.id='toggle';toggle.textContent='𖣐';toggle.title='点击展开/收起；拖动移动';
 shadow.appendChild(toggle);
 const panel=document.createElement('div');panel.id='panel';
 const siteCfg=Config.getSite(host);
 const siteTheme=siteCfg&&isValidTheme(siteCfg.theme)?siteCfg.theme:null;
 const themeLabel=siteTheme!==null?THEME_LABEL[siteTheme]:'跟随全局('+THEME_LABEL_SHORT[cfg.theme]+')';
 panel.innerHTML=`<div class="btns" style="margin-bottom:8px"><button id="advBtn">⚙️ 高级设置 ▼</button></div>
<div id="advPanel" style="display:none">
<hr class="divider"><div class="stitle">保存配置</div>
<div class="btns btn-primary"><button id="saveG">💾 存全局</button><button id="saveS">💾 存本站</button></div>
<hr class="divider"><div class="stitle">本地图片</div>
<div class="btns"><button id="pickG">🖼️ 全局本地图</button><button id="pickS">🖼️ 本站本地图</button></div>
<hr class="divider"><div class="stitle">导入导出</div>
<div class="btns btn-export"><button id="expBtn">📦 导出压缩包</button><button id="impBtn">📂 导入压缩包</button></div>
<hr class="divider"><div class="stitle">重置设置</div>
<div class="btns btn-danger"><button id="resetG">🔄 全局默认</button><button id="resetS">🗑️ 清本站</button></div>
</div>
<hr class="divider"><div class="stitle">背景图片</div>
<div class="row"><div class="lab">全局背景图 URL</div><input id="gUrl" type="text" placeholder="输入网络图片链接"></div>
<div class="row"><div class="lab">当前站点背景图 URL</div><input id="sUrl" type="text" placeholder="留空则使用全局图片"></div>
<div class="row"><div class="lab">当前站点文字色调 <span class="theme-txt" id="themeTxt">${themeLabel}</span></div>
<div class="theme-btns">
<button data-t="1"${siteTheme===1?' class="active"':''}>🌙 ${THEME_LABEL_SHORT[1]}</button>
<button data-t="2"${siteTheme===2?' class="active"':''}>☀️ ${THEME_LABEL_SHORT[2]}</button>
<button data-t="0"${siteTheme===null?' class="active"':''}>↩ 默认</button>
</div></div>
<div class="row"><div class="lab">透明度 <span id="opTxt">${Math.round(cfg.opacity*100)}%</span></div><input id="opR" type="range" min="10" max="100" step="1" value="${Math.round(cfg.opacity*100)}"></div>
<div class="row"><div class="lab">背景模糊 <span id="blTxt">${cfg.blur}px</span></div><input id="blR" type="range" min="0" max="50" step="1" value="${cfg.blur}"></div>
<div class="row"><div class="lab">弹层模糊 <span id="nbTxt">${cfg.nativeElementBlur}px</span></div><input id="nbR" type="range" min="0" max="20" step="1" value="${cfg.nativeElementBlur}"></div>
<hr class="divider"><div class="stitle">自动弹层增强</div>
<div class="row"><div class="lab">自动弹层模糊 <span id="obTxt">${cfg.overlayBlur}px</span></div><input id="obR" type="range" min="0" max="40" step="1" value="${cfg.overlayBlur}"></div>
<div class="row"><div class="lab">自动弹层透明 <span id="oaTxt">${cfg.overlayAlpha.toFixed(2)}</span></div><input id="oaR" type="range" min="0" max="80" step="1" value="${Math.round(cfg.overlayAlpha*100)}"></div>`;
 shadow.appendChild(panel);
 (document.body||document.documentElement).appendChild(box);
 FloatPanel.node=box;FloatPanel.shouldExist=true;
 const $=id=>shadow.getElementById(id);
 const advBtn=$('advBtn'),advPanel=$('advPanel'),gUrlEl=$('gUrl'),sUrlEl=$('sUrl');
 const opR=$('opR'),blR=$('blR'),nbR=$('nbR'),obR=$('obR'),oaR=$('oaR');
 const opTxt=$('opTxt'),blTxt=$('blTxt'),nbTxt=$('nbTxt'),obTxt=$('obTxt'),oaTxt=$('oaTxt');
 const tBtns=shadow.querySelectorAll('.theme-btns button'),themeTxt=$('themeTxt');
 const cGU=Config.getGlobal().url,cSU=(Config.getSite(host)||{}).url||'';
 gUrlEl.value=(ImageStore.isCacheKey(cGU)||Utils.isDataImageUrl(cGU))?'':cGU;
 sUrlEl.value=(ImageStore.isCacheKey(cSU)||Utils.isDataImageUrl(cSU))?'':cSU;
 let panelTheme=siteTheme;
 const track=el=>{const mn=Number(el.min)||0,mx=Number(el.max)||100;el.style.setProperty('--rp',((Number(el.value)-mn)/(mx-mn))*100+'%');};
 const updateThemeTxt=()=>{
  const et=panelTheme!==null?panelTheme:Config.merge(Utils.getHost()).theme;
  themeTxt.textContent=panelTheme!==null?THEME_LABEL[panelTheme]:'跟随全局('+THEME_LABEL_SHORT[et]+')';};
 const getLive=()=>({
  gUrl:gUrlEl.value.trim(),sUrl:sUrlEl.value.trim(),
  opacity:Utils.clamp(Number(opR.value)/100,.1,1),blur:Utils.clamp(Number(blR.value),0,50),
  nb:Utils.clamp(Number(nbR.value),0,20),ob:Utils.clamp(Number(obR.value),0,40),oa:Utils.clamp(Number(oaR.value)/100,0,.8),
  theme:panelTheme!==null?panelTheme:Config.merge(Utils.getHost()).theme,themeOv:panelTheme!==null});
 const updateTxt=()=>{const v=getLive();opTxt.textContent=Math.round(v.opacity*100)+'%';blTxt.textContent=v.blur+'px';nbTxt.textContent=v.nb+'px';obTxt.textContent=v.ob+'px';oaTxt.textContent=v.oa.toFixed(2);};
 let lpRaf=null;
 const livePreview=()=>{
  if(lpRaf)return;
  lpRaf=requestAnimationFrame(()=>{
   lpRaf=null;
   const m=Config.merge(Utils.getHost()),v=getLive(),pc=Object.assign({},m);
   if(v.sUrl)pc.url=v.sUrl;else if(v.gUrl)pc.url=v.gUrl;
   pc.opacity=v.opacity;pc.blur=v.blur;pc.nativeElementBlur=v.nb;pc.enabled=true;pc.theme=v.theme;
   let fu=pc.url;if(ImageStore.isCacheKey(fu))fu=BackgroundImage.url||'';
   LivePreview.config=pc;
   LivePreview.overlayBlur=v.ob;LivePreview.overlayAlpha=v.oa;
   const css=StyleBuilder.buildAll(pc,fu),sn=StyleManager.ensureStyleNode();
   if(sn.textContent!==css)sn.textContent=css;
   StyleManager.applyNativeBlur(v.nb,pc.theme);
   SiteAdapters.stripXHeaderBlur();
   OverlayEnhancer.force();});};
 [opR,blR,nbR,obR,oaR].forEach(track);
 [gUrlEl,sUrlEl,opR,blR,nbR,obR,oaR].forEach(el=>el.addEventListener('input',()=>{if(el.type==='range')track(el);updateTxt();livePreview();}));
 tBtns.forEach(btn=>btn.addEventListener('click',e=>{
  e.stopPropagation();const t=parseInt(btn.dataset.t);
  panelTheme=t===0?null:t;
  tBtns.forEach(b=>b.classList.toggle('active',panelTheme===null?b.dataset.t==='0':parseInt(b.dataset.t)===panelTheme));
  updateThemeTxt();livePreview();}));
 let protectTimer=null;
 const collapse=()=>{
  panel.style.display='none';advPanel.style.display='none';advBtn.textContent='⚙️ 高级设置 ▼';
  if(protectTimer)clearTimeout(protectTimer);panel.style.pointerEvents='';panel.style.opacity='';};
 FloatPanel.closePanel=collapse;
 toggle.addEventListener('click',e=>{
  e.stopPropagation();e.preventDefault();if(toggle.__dragging)return;
  if(getComputedStyle(panel).display==='none'){
   panel.style.display='block';advPanel.style.display='none';advBtn.textContent='⚙️ 高级设置 ▼';
   panel.style.pointerEvents='none';panel.style.opacity='0.85';
   if(protectTimer)clearTimeout(protectTimer);
   protectTimer=setTimeout(()=>{panel.style.pointerEvents='';panel.style.opacity='';},400);
  }else collapse();});
 advBtn.addEventListener('click',e=>{
  e.stopPropagation();const h=advPanel.style.display==='none';
  advPanel.style.display=h?'block':'none';panel.style.display='block';
  advBtn.textContent=h?'⚙️ 高级设置 ▲':'⚙️ 高级设置 ▼';});
 $('saveG').addEventListener('click',e=>{
  e.stopPropagation();const v=getLive();Config.invalidate();
  if(v.gUrl)Store.set(KEYS.url,v.gUrl);
  Store.set(KEYS.opacity,v.opacity);Store.set(KEYS.blur,v.blur);Store.set(KEYS.nativeElementBlur,v.nb);
  Store.set(KEYS.overlayBlur,v.ob);Store.set(KEYS.overlayAlpha,v.oa);Store.set(KEYS.theme,v.theme);
  LivePreview.clear();StyleManager.applyAgain();alert('已保存到全局配置');});
 $('saveS').addEventListener('click',e=>{
  e.stopPropagation();const v=getLive(),h=Utils.getHost();Config.invalidate();
  const ec=Config.getSite(h)||{};
  const p={url:v.sUrl||ec.url,opacity:v.opacity,blur:v.blur,nativeElementBlur:v.nb,overlayBlur:v.ob,overlayAlpha:v.oa};
  if(v.themeOv)p.theme=v.theme;else delete ec.theme;
  Config.setSite(h,Object.assign({},ec,p));
  LivePreview.clear();StyleManager.applyAgain();alert('已保存到本站配置');});
 $('pickG').addEventListener('click',e=>{
  e.stopPropagation();
  ImageTools.pickLocal((u,f)=>{Store.set(KEYS.url,u);Config.invalidate();gUrlEl.value='';sUrlEl.value='';LivePreview.clear();StyleManager.applyAgain();alert('已设置全局本地图片：'+f.name);});});
 $('pickS').addEventListener('click',e=>{
  e.stopPropagation();
  ImageTools.pickLocal((u,f)=>{const h=Utils.getHost();Config.setSite(h,Object.assign({},Config.getSite(h)||{},{url:u}));Config.invalidate();sUrlEl.value='';gUrlEl.value='';LivePreview.clear();StyleManager.applyAgain();alert('已设置本站本地图片：'+f.name);});});
 $('expBtn').addEventListener('click',e=>{e.stopPropagation();ImportExport.exportZip();});
 $('impBtn').addEventListener('click',e=>{e.stopPropagation();ImportExport.importZip();});
 $('resetG').addEventListener('click',e=>{
  e.stopPropagation();if(!confirm('确定恢复全局默认设置？'))return;
  Store.set(KEYS.url,DEFAULTS.url);Store.set(KEYS.opacity,DEFAULTS.opacity);Store.set(KEYS.blur,DEFAULTS.blur);
  Store.set(KEYS.nativeElementBlur,DEFAULTS.nativeElementBlur);Store.set(KEYS.overlayBlur,DEFAULTS.overlayBlur);Store.set(KEYS.overlayAlpha,DEFAULTS.overlayAlpha);
  Store.set(KEYS.theme,DEFAULTS.theme);
  gUrlEl.value=DEFAULTS.url;opR.value=Math.round(DEFAULTS.opacity*100);blR.value=DEFAULTS.blur;
  nbR.value=DEFAULTS.nativeElementBlur;obR.value=DEFAULTS.overlayBlur;oaR.value=Math.round(DEFAULTS.overlayAlpha*100);
  sUrlEl.value='';panelTheme=null;
  tBtns.forEach(b=>b.classList.toggle('active',b.dataset.t==='0'));
  updateThemeTxt();[opR,blR,nbR,obR,oaR].forEach(track);
  updateTxt();LivePreview.clear();StyleManager.applyAgain();alert('已恢复全局默认值');});
 $('resetS').addEventListener('click',e=>{
  e.stopPropagation();if(!confirm('确定清空当前站点的所有单独配置？'))return;
  Config.invalidate();Config.removeSite(Utils.getHost());sUrlEl.value='';
  panelTheme=null;tBtns.forEach(b=>b.classList.toggle('active',b.dataset.t==='0'));
  const rc=Config.merge(Utils.getHost());
  opR.value=Math.round(rc.opacity*100);blR.value=rc.blur;nbR.value=rc.nativeElementBlur;
  obR.value=rc.overlayBlur;oaR.value=Math.round(rc.overlayAlpha*100);
  updateThemeTxt();[opR,blR,nbR,obR,oaR].forEach(track);
  updateTxt();LivePreview.clear();StyleManager.applyAgain();alert('已清除当前站点配置');});
 (function(){
  let sx=0,sy=0,sr=0,sb=0;
  function dn(e){
   const ev=e.touches?e.touches[0]:e,r=box.getBoundingClientRect();
   sx=ev.clientX;sy=ev.clientY;
   sr=(document.documentElement.clientWidth||innerWidth)-r.right;
   sb=(document.documentElement.clientHeight||innerHeight)-r.bottom;
   toggle.__dragging=false;
   document.addEventListener('mousemove',mv,true);document.addEventListener('mouseup',up,true);
   document.addEventListener('touchmove',mv,{passive:false});document.addEventListener('touchend',up,true);}
  function mv(e){
   const ev=e.touches?e.touches[0]:e,dx=ev.clientX-sx,dy=ev.clientY-sy;
   if(Math.abs(dx)>3||Math.abs(dy)>3)toggle.__dragging=true;
   const vw=document.documentElement.clientWidth||innerWidth;
   const vh=document.documentElement.clientHeight||innerHeight;
   box.style.right=Utils.clamp(sr-dx,0,Math.max(0,vw-46))+'px';
   box.style.bottom=Utils.clamp(sb-dy,0,Math.max(0,vh-46))+'px';
   if(e.cancelable)e.preventDefault();}
  function up(){
   document.removeEventListener('mousemove',mv,true);document.removeEventListener('mouseup',up,true);
   document.removeEventListener('touchmove',mv,{passive:false});document.removeEventListener('touchend',up,true);
   if(toggle.__dragging){
    const fp=Utils.safePos({right:parseFloat(box.style.right)||0,bottom:parseFloat(box.style.bottom)||0});
    box.style.right=fp.right+'px';box.style.bottom=fp.bottom+'px';
    Store.set(KEYS.floatPos,JSON.stringify(fp));Config.invalidate();}}
  toggle.addEventListener('mousedown',dn);toggle.addEventListener('touchstart',dn,{passive:true});
 })();},
fixPosition(el){
 if(!el)return;
 const vw=(document.documentElement&&document.documentElement.clientWidth)||innerWidth||360;
 const vh=(document.documentElement&&document.documentElement.clientHeight)||innerHeight||640;
 const curR=parseFloat(el.style.right);
 const curB=parseFloat(el.style.bottom);
 const rv=Number.isFinite(curR)?curR:10;
 const bv=Number.isFinite(curB)?curB:90;
 const newR=Utils.clamp(rv,0,Math.max(0,vw-46));
 const newB=Utils.clamp(bv,0,Math.max(0,vh-46));
 if(!Number.isFinite(curR)||curR!==newR)el.style.right=newR+'px';
 if(!Number.isFinite(curB)||curB!==newB)el.style.bottom=newB+'px';},
ensureAlive(){
 if(!FloatPanel.shouldExist)return;
 if(!Config.merge(Utils.getHost()).floatVisible)return;
 const el=FloatPanel.node||document.getElementById(FLOAT_ID);
 if(!el||!((document.body&&document.body.contains(el))||document.documentElement.contains(el))){FloatPanel.node=null;FloatPanel.create();}
 else{FloatPanel.node=el;FloatPanel.fixPosition(el);}}
};
const Menus={
register(){
 const host=Utils.getHost(),g=Config.getGlobal(),s=Config.getSite(host);
 GM_registerMenuCommand(g.enabled?'❌ 关闭背景（全局）':'✅ 开启背景（全局）',()=>Config.setGlobalValue(KEYS.enabled,!g.enabled));
 GM_registerMenuCommand(g.listMode==='blacklist'?'⚪ 切换白名单':'⚫ 切换黑名单',()=>Config.setGlobalValue(KEYS.listMode,g.listMode==='blacklist'?'whitelist':'blacklist'));
 GM_registerMenuCommand(Config.inSiteList(host)?'📌 移出站点列表':'📌 加入站点列表',()=>Config.toggleCurrentSiteInList());
 GM_registerMenuCommand('🌙 '+THEME_LABEL[1]+'（本站）',()=>Config.updateCurrentSite({theme:1}));
 GM_registerMenuCommand('☀️ '+THEME_LABEL[2]+'（本站）',()=>Config.updateCurrentSite({theme:2}));
 GM_registerMenuCommand('🎨 恢复默认文字色调（本站）',()=>{const h=Utils.getHost(),c=Config.getSite(h);if(c){delete c.theme;Config.setSite(h,c);}Config.invalidate();StyleManager.applyAgain();});
 GM_registerMenuCommand(s&&s.enabled===false?'🟢 单独启用':'🔴 单独禁用',()=>Config.updateCurrentSite({enabled:(Config.getSite(host)||{}).enabled===false}));}
};
const Bootstrap={
_listenersBound:false,_mutationTimer:null,_mutationUrgent:false,
bindGlobalListeners(){
 if(Bootstrap._listenersBound)return;
 Bootstrap._listenersBound=true;
 document.addEventListener('click',e=>{
  const box=FloatPanel.node;
  if(!box)return;
  if(e.target!==box&&!box.contains(e.target)&&FloatPanel.closePanel)FloatPanel.closePanel();},true);

},
observe(){
 const runWork=(urgent)=>{
  Bootstrap._mutationTimer=null;
  Bootstrap._mutationUrgent=false;
  const cfg=Config.merge(Utils.getHost());
  if(cfg.enabled&&!CaptchaGuard.active&&!document.getElementById(STYLE_ID)){StyleManager.styleNode=null;StyleManager.applyStyle();}
  const ov=Config.getEffectiveOverlayValues();
  if(cfg.enabled&&!CaptchaGuard.active&&(ov.blur>0||ov.alpha>0))OverlayEnhancer.request(urgent);
  SiteAdapters.stripXHeaderBlur();
  ShadowFixer.run();
  FloatPanel.ensureAlive();
  HamburgerFixer.fix();
  AdmSearchFixer.fix();
 };
 new MutationObserver((muts)=>{
  CaptchaGuard.throttledCheck();
  let skipAll=true;
  let urgent=false;
  for(const m of muts){
   if(m.type!=='childList')continue;
   const tgt=m.target;
   if(tgt&&tgt.nodeType===1&&(tgt.id==='nav_new'||tgt.id==='shadow'||(tgt.closest&&(tgt.closest('#nav_new')||tgt.closest('#header')))))continue;
   skipAll=false;
   for(const n of m.addedNodes){
    if(n.nodeType!==1)continue;
    if(n.id==='nav_new'||(n.closest&&(n.closest('#nav_new')||n.closest('#header'))))continue;
    let st;
    try{st=getComputedStyle(n);}catch(e){continue;}
    if(st.position==='fixed'||st.position==='absolute'||st.zIndex!=='auto'){urgent=true;break;}
   }
   if(urgent)break;
  }
  if(skipAll)return;

  if(Bootstrap._mutationTimer!==null){
   if(urgent&&!Bootstrap._mutationUrgent){
    Bootstrap._mutationUrgent=true;
    clearTimeout(Bootstrap._mutationTimer);
    Bootstrap._mutationTimer=setTimeout(()=>runWork(true),0);
   }
   return;
  }
  Bootstrap._mutationUrgent=urgent;
  Bootstrap._mutationTimer=setTimeout(()=>runWork(urgent),urgent?0:200);
 }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','open','aria-hidden','style','data-state']});},
init(){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)OverlayEnhancer.stopScanTimer();else OverlayEnhancer.startScanTimer();});
 FloatPanel.shouldExist=Config.getGlobal().floatVisible;
 StyleManager.applySkeletonStyle();
 StyleManager.applyStyleFull();
 Bootstrap.bindGlobalListeners();
 Bootstrap.observe();
 AdmSearchFixer.init();
 const onReady=()=>{
  CaptchaGuard.throttledCheck();
  StyleManager.applyAgain();
  ShadowFixer.run();
  FloatPanel.create();
  OverlayEnhancer.startScanTimer();
  HamburgerFixer.fix(true);
  AdmSearchFixer.fix();
 };
 if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',onReady,{once:true});
 }else{
  onReady();
 }
 addEventListener('load',()=>{
  CaptchaGuard.throttledCheck();StyleManager.applyAgain();ShadowFixer.run();FloatPanel.create();
  HamburgerFixer.fix(true);
  AdmSearchFixer.fix();  setTimeout(()=>{FloatPanel.ensureAlive();StyleManager.applyStyleFull();ShadowFixer.run();HamburgerFixer.fix(true);AdmSearchFixer.fix();},500);  setTimeout(()=>{FloatPanel.ensureAlive();StyleManager.applyStyleFull();ShadowFixer.run();HamburgerFixer.fix(true);AdmSearchFixer.fix();},2000);},{once:true});
 HamburgerFixer.fix(true);
 AdmSearchFixer.fix();
 Menus.register();}
};
Bootstrap.init();
})();
