'use strict'
importScripts('registry.js?v=13','sim.js?v=13','lab.js?v=13')
onmessage=({data})=>{
 const w=new World(data.version)
 w.cells=data.cells;w.serial=data.serial;w.tick=data.tick
 postMessage((data.transport?throughput12:data.logic?testLogic:testPulse)(w,...data.args))
}
