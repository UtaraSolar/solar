import asyncio,sys;sys.path.insert(0,'/tmp')
import fx
async def main():
  s=sys.argv[1]
  await fx.home(s,'d',waits=(1400,)+(700,)*9,tag='o',hash='')
asyncio.run(main())
