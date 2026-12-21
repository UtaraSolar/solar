// Company guarantee generation has ended, including administrator reissue.
// Historical agreements and browser-local drafts are intentionally untouched.
export const REBATE_RETIRED=true;
export function mountRetired(host){
 const en=document.documentElement.lang==='en';
 const section=document.createElement('section');section.className='rebate-workspace';
 const heading=document.createElement('h1');heading.textContent=en?'RM3,000 Guarantee entry closed':'RM3,000 Guarantee 入口已关闭';
 const note=document.createElement('p');note.textContent=en?'The company guarantee agreement can no longer be generated, including administrator reissue. Existing agreements and saved drafts have not been deleted. The installation agreement generator remains available.':'公司担保协议已停止生成，管理员补发也已关闭。既有协议和已保存草稿不会被删除，安装协议（AG）仍可正常使用。';
 const link=document.createElement('a');link.href='/agreement/';link.textContent=en?'Open installation agreement':'打开安装协议（AG）';
 section.append(heading,note,link);host.replaceChildren(section);return {destroy:()=>section.remove()};
}
