'use strict'
importScripts('registry.js?v=11','sim.js?v=11','lab.js?v=11')
onmessage=({data})=>{
 const w=new World(data.version)
 w.cells=data.cells;w.serial=data.serial;w.tick=data.tick
 postMessage((data.logic?testLogic:testPulse)(w,...data.args))
}
