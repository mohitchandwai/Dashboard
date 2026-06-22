/* ============================================================
   Mother's Care — AI Triage System
   Lightweight SVG chart renderers. No external libraries.
   (Toggles, message sending, etc. are now handled server-side
   by the Express app — see server.js — so the client JS here
   only needs to draw charts.)
   ============================================================ */

(function(){
  "use strict";

  var COLORS = {
    gold:  "#c99a4f",
    navy:  "#142540",
    red:   "#c4423d",
    orange:"#c0791e",
    green: "#1f8a4f",
    blue:  "#33599e",
    grid:  "#eef0f3",
    axis:  "#9aa1b3"
  };

  function el(tag, attrs){
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for(var k in attrs){ e.setAttribute(k, attrs[k]); }
    return e;
  }

  function renderLineChart(containerId, opts){
    var host = document.getElementById(containerId);
    if(!host) return;
    var width = opts.width || host.clientWidth || 480;
    var height = opts.height || 220;
    var padL = 34, padR = 10, padT = 14, padB = 26;
    var innerW = width - padL - padR;
    var innerH = height - padT - padB;

    var allVals = [];
    opts.series.forEach(function(s){ allVals = allVals.concat(s.data); });
    var yMax = opts.yMax !== undefined ? opts.yMax : Math.max.apply(null, allVals) * 1.15;
    var yMin = 0;
    var n = opts.labels.length;

    var svg = el("svg", {viewBox:"0 0 "+width+" "+height, width:"100%", height:height, preserveAspectRatio:"none"});

    var ticks = opts.yTicks || 4;
    for(var t=0;t<=ticks;t++){
      var val = yMin + (yMax-yMin) * (t/ticks);
      var y = padT + innerH - (innerH * (t/ticks));
      svg.appendChild(el("line", {x1:padL, x2:width-padR, y1:y, y2:y, stroke:COLORS.grid, "stroke-width":1}));
      var lbl = el("text", {x:4, y:y+3, "font-size":"10", fill:COLORS.axis, "font-family":"-apple-system,Helvetica,Arial,sans-serif"});
      lbl.textContent = opts.yFormat ? opts.yFormat(val) : Math.round(val);
      svg.appendChild(lbl);
    }

    function xPos(i){ return padL + (n<=1 ? 0 : (innerW * (i/(n-1)))); }
    function yPos(v){ return padT + innerH - (innerH * ((v-yMin)/(yMax-yMin || 1))); }

    opts.series.forEach(function(s){
      if(s.area){
        var d = "M "+xPos(0)+" "+yPos(s.data[0]);
        for(var i=1;i<s.data.length;i++){ d += " L "+xPos(i)+" "+yPos(s.data[i]); }
        d += " L "+xPos(s.data.length-1)+" "+(padT+innerH)+" L "+xPos(0)+" "+(padT+innerH)+" Z";
        var gradId = containerId+"-grad-"+s.name.replace(/\s+/g,"");
        var defs = el("defs",{});
        var grad = el("linearGradient",{id:gradId, x1:"0", y1:"0", x2:"0", y2:"1"});
        var stop1 = el("stop",{offset:"0%","stop-color":s.color,"stop-opacity":"0.18"});
        var stop2 = el("stop",{offset:"100%","stop-color":s.color,"stop-opacity":"0.02"});
        grad.appendChild(stop1); grad.appendChild(stop2); defs.appendChild(grad);
        svg.appendChild(defs);
        svg.appendChild(el("path",{d:d, fill:"url(#"+gradId+")", stroke:"none"}));
      }
    });

    opts.series.forEach(function(s){
      var d = "M "+xPos(0)+" "+yPos(s.data[0]);
      for(var i=1;i<s.data.length;i++){ d += " L "+xPos(i)+" "+yPos(s.data[i]); }
      var lineAttrs = {d:d, fill:"none", stroke:s.color, "stroke-width":2.25, "stroke-linecap":"round", "stroke-linejoin":"round"};
      if(s.dashed) lineAttrs["stroke-dasharray"] = "4 4";
      svg.appendChild(el("path", lineAttrs));
      if(!s.dashed){
        s.data.forEach(function(v,i){
          svg.appendChild(el("circle",{cx:xPos(i), cy:yPos(v), r:3.2, fill:"#fff", stroke:s.color, "stroke-width":2}));
        });
      }
    });

    opts.labels.forEach(function(lab,i){
      var tx = el("text", {x:xPos(i), y:height-6, "font-size":"10.5", fill:COLORS.axis, "text-anchor":"middle", "font-family":"-apple-system,Helvetica,Arial,sans-serif"});
      tx.textContent = lab;
      svg.appendChild(tx);
    });

    host.innerHTML = "";
    host.appendChild(svg);
  }

  function renderDonut(containerId, segments, opts){
    opts = opts || {};
    var host = document.getElementById(containerId);
    if(!host) return;
    var size = opts.size || 150;
    var thickness = opts.thickness || 20;
    var r = (size - thickness)/2;
    var cx = size/2, cy = size/2;
    var circumference = 2*Math.PI*r;
    var total = segments.reduce(function(a,s){return a+s.value;},0);

    var svg = el("svg", {viewBox:"0 0 "+size+" "+size, width:size, height:size});
    var g = el("g", {transform:"rotate(-90 "+cx+" "+cy+")"});
    g.appendChild(el("circle",{cx:cx,cy:cy,r:r,fill:"none",stroke:"#eef0f3","stroke-width":thickness}));

    var offset = 0;
    segments.forEach(function(s){
      var frac = total ? s.value/total : 0;
      var len = frac*circumference;
      var circle = el("circle",{
        cx:cx, cy:cy, r:r, fill:"none", stroke:s.color, "stroke-width":thickness,
        "stroke-dasharray": len+" "+(circumference-len),
        "stroke-dashoffset": -offset,
        "stroke-linecap":"butt"
      });
      g.appendChild(circle);
      offset += len;
    });
    svg.appendChild(g);

    if(opts.centerValue){
      var cv = el("text",{x:cx,y:cy-2,"text-anchor":"middle","font-size":opts.centerSize||"22","font-weight":"700",fill:"#161f2e","font-family":"Georgia,serif"});
      cv.textContent = opts.centerValue;
      svg.appendChild(cv);
    }
    if(opts.centerLabel){
      var cl = el("text",{x:cx,y:cy+16,"text-anchor":"middle","font-size":"10.5",fill:"#9aa1b3","font-family":"-apple-system,Helvetica,Arial,sans-serif"});
      cl.textContent = opts.centerLabel;
      svg.appendChild(cl);
    }

    host.innerHTML = "";
    host.appendChild(svg);
  }

  window.MC = { renderLineChart: renderLineChart, renderDonut: renderDonut };

  /* Cosmetic-only: highlight a thread row when clicked, purely visual
     (selecting a thread for real is done via the server-rendered link). */
  document.addEventListener("click", function(e){
    var thread = e.target.closest && e.target.closest(".thread-item[data-nav]");
    if(thread){ /* navigation handled by the wrapping <a>, nothing to do */ }
  });

})();
