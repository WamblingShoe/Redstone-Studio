'use strict'
importScripts('registry.js?v=10','sim.js?v=10','lab.js?v=10')
onmessage=({data})=>{
 const w=new World(data.version)
 w.cells=data.cells;w.serial=data.serial;w.tick=data.tick
 postMessage((data.logic?testLogic:testPulse)(w,...data.args))
}
