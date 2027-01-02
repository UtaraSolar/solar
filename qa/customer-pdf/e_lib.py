async def choose(g,q,key,text):
  await q.locator(f'.own-select-trigger[data-select-for="{key}"]').click();await g.wait_for_timeout(300)
  opts=await q.locator('.selection-option:visible').all_inner_texts();sel=await q.locator('[aria-selected=true]:visible').all_inner_texts()
  await q.locator('.selection-option:visible',has_text=text).first.click();return opts,sel
