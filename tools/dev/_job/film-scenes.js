const Y={part3:true,sable_joined:true,wg_plan:true,p61_seen:1,p61:2,y235:1};
const pre="T.fresh(Object.assign("+JSON.stringify(Y)+",";
const mk=(n,s)=>[n,new Function(s)];
module.exports=[
 mk('smoke',pre+"{r235:7}));T.go('p61_yard',20,9.45,0);T.hold(21.5,9.45,0.42,0.22);"),
 mk('hands',pre+"{r235:10,press_taken:true}));T.go('p61_yard',26.3,14.5,3.1);T.hold(26.3,9.9,Math.PI+0.12,-0.05);W('shout');T.step(40);"),
 mk('one',pre+"{r235:10,press_taken:true}));T.go('p61_yard',26.3,14.5,3.1);T.hold(25.6,9.6,Math.PI,-0.05);W('one');"),
 mk('wait',pre+"{r235:10,press_taken:true}));T.go('p61_yard',26.3,14.5,3.1);T.hold(25.9,9.5,Math.PI,-0.05);W('wait');T.step(60);"),
 mk('bench',pre+"{p61:3}));T.go('p61_yard',19,9.9,0);T.hold(19.4,9.95,-1.2,-0.05);T.step(5);"),
 mk('outside',pre+"{p61:3}));T.go('p61_yard',17,14,0);T.hold(15.5,14.0,-1.2,-0.02);T.step(5);"),
 mk('archsteps',pre+"{r235:2}));T.go('malting',13.5,20.2,-1.57);A('cores');T.hold(12.0,17.9,1.15,-0.08);T.step(20);"),
 mk('archkneel',pre+"{r235:2}));T.go('malting',13.5,20.2,-1.57);A('kneel');T.hold(15.6,20.4,-2.55,-0.05);T.step(5);"),
 mk('archvoice',pre+"{r235:2}));T.go('malting',13.5,20.2,-1.57);A('nine');T.hold(15.9,18.7,-0.5,-0.04);T.step(5);"),
 mk('archroom',pre+"{r235:2}));T.go('malting',13.5,20.2,-1.57);A('list');T.hold(16.2,20.6,-1.95,-0.02);T.step(5);"),
];
