window.dispatchEvent(new CustomEvent('spower-release-version',{detail:'3.5.2'}));
// Asked by Wei on 1 Jan 2027: every page opened before this moment reloads once by itself, on the home page, where the New Year countdown
// plays again. The mark in this tab prevents a second time.
try{if(performance.timeOrigin<Date.parse('2026-12-31T16:14:00Z')&&!sessionStorage.getItem('spower:forced:3.5.2')){sessionStorage.setItem('spower:forced:3.5.2','1');if(location.hash)history.replaceState(null,'',location.pathname+location.search);location.reload()}}catch{}
