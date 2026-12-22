if(window.frameElement?.matches('#guide30 iframe.stage30') && parent.location.origin===location.origin){
 const page=JSON.parse(document.querySelector('#sample').textContent)
 document.open()
 document.write(page)
 document.close()
}else location.replace('/')
