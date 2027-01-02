// node tune.js '{"rankK":[..]}' : sim.js with balance numbers changed, for trying things out
require('./load.js');Object.assign(HM.BALANCE,JSON.parse(process.argv[2]));process.argv.splice(2,1);require('./sim.js')
