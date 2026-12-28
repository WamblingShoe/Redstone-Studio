'use strict'
importScripts('sim.js?v=9','lab.js?v=9')
onmessage=({data})=>{
 const w=new World(data.version)
 w.cells=data.cells;w.serial=data.serial;w.tick=data.tick
 postMessage((data.logic?testLogic:testPulse)(w,...data.args))
}
