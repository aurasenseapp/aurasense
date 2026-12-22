(function(){
  var NOOP=new Proxy(function(){},{get:function(t,p){if(p===Symbol.toPrimitive)return function(){return '';};if(p==='then')return undefined;return NOOP;},apply:function(){return undefined;}});
  function Ev(){this._h={};}
  Ev.prototype.on=function(t,a,b){var f=(typeof a==='function')?a:b;if(typeof f!=='function')return this;(this._h[t]=this._h[t]||[]).push(f);return this;};
  Ev.prototype.off=function(t,f){var l=this._h[t]||[],i=l.indexOf(f);if(i>=0)l.splice(i,1);return this;};
  Ev.prototype.once=function(t,f){var s=this;if(typeof f!=='function')return new Promise(function(r){s.once(t,r);});function g(e){s.off(t,g);f(e);}return this.on(t,g);};
  Ev.prototype.fire=function(t,e){e=e||{};e.type=t;e.target=this;(this._h[t]||[]).slice().forEach(function(f){try{f(e);}catch(err){console.error('[fakemap handler '+t+']',err&&err.stack||err);}});return this;};
  function merc(lat){var s=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);return Math.log((1+s)/(1-s))/2;}
  function Map(o){
    Ev.call(this);o=o||{};
    var c=o.center||[0,0];this._c={lng:+c[0]||0,lat:+c[1]||0};this._z=(o.zoom!=null)?o.zoom:1;
    this._ct=(typeof o.container==='string')?document.getElementById(o.container):o.container;
    var cv=document.createElement('canvas');cv.className='mapboxgl-canvas';cv.width=800;cv.height=600;
    cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;background:radial-gradient(circle at 50% 50%,#3a3560,#151226)';
    this._cv=cv;if(this._ct){this._ct.appendChild(cv);}
    this._src={};this._lay={};this._anim=null;
    this.dragRotate=NOOP;this.touchZoomRotate=NOOP;this.scrollZoom=NOOP;this.dragPan=NOOP;this.keyboard=NOOP;this.doubleClickZoom=NOOP;this.boxZoom=NOOP;this.touchPitch=NOOP;
    var self=this;window.__fakeMap=this;
    setTimeout(function(){self._ok=true;self.fire('style.load');self.fire('load');self.fire('idle');},60);
  }
  Map.prototype=Object.create(Ev.prototype);
  var P=Map.prototype;
  P._size=function(){var r=this._ct?this._ct.getBoundingClientRect():{width:innerWidth,height:innerHeight};return {w:r.width||innerWidth,h:r.height||innerHeight};};
  P.getCenter=function(){var c=this._c;return {lng:c.lng,lat:c.lat,toArray:function(){return [c.lng,c.lat];},wrap:function(){return this;}};};
  P.getZoom=function(){return this._z;};P.getBearing=function(){return 0;};P.getPitch=function(){return 0;};
  P.project=function(ll){var lng=Array.isArray(ll)?ll[0]:ll.lng,lat=Array.isArray(ll)?ll[1]:ll.lat,s=this._size(),k=512*Math.pow(2,this._z)/360,o=this._off||[0,0];
    return {x:s.w/2+o[0]+(lng-this._c.lng)*k,y:s.h/2+o[1]-(merc(lat)-merc(this._c.lat))*k*180/Math.PI};};
  P.unproject=function(p){var x=Array.isArray(p)?p[0]:p.x,y=Array.isArray(p)?p[1]:p.y,s=this._size(),k=512*Math.pow(2,this._z)/360;
    var lng=this._c.lng+(x-s.w/2)/k,m=merc(this._c.lat)-(y-s.h/2)/(k*180/Math.PI),lat=Math.atan(Math.sinh(m))*180/Math.PI;return {lng:lng,lat:lat};};
  P.getBounds=function(){var s=this._size(),a=this.unproject([0,s.h]),b=this.unproject([s.w,0]);
    return {getWest:function(){return a.lng;},getSouth:function(){return a.lat;},getEast:function(){return b.lng;},getNorth:function(){return b.lat;},
      contains:function(ll){var lng=Array.isArray(ll)?ll[0]:ll.lng,lat=Array.isArray(ll)?ll[1]:ll.lat;return lng>=a.lng&&lng<=b.lng&&lat>=a.lat&&lat<=b.lat;},
      toArray:function(){return [[a.lng,a.lat],[b.lng,b.lat]];}};};
  P._go=function(opts,ev,dur){
    var self=this;opts=opts||{};ev=ev||{};if(this._anim){clearTimeout(this._anim);this._anim=null;}
    if(opts.offset)this._off=opts.offset;
    var to={lng:this._c.lng,lat:this._c.lat},z1=(opts.zoom!=null)?opts.zoom:this._z;
    if(opts.center){var c=opts.center;to={lng:Array.isArray(c)?c[0]:c.lng,lat:Array.isArray(c)?c[1]:c.lat};}
    var d=(dur!=null)?dur:((opts.duration!=null)?opts.duration:1200);
    if(window.__flightScale!=null)d=d*window.__flightScale;
    var ex=function(){var e={};for(var k in ev)e[k]=ev[k];return e;};
    this.fire('movestart',ex());this.fire('zoomstart',ex());
    var from={lng:this._c.lng,lat:this._c.lat,z:this._z},t0=performance.now();
    function step(){var k=d>0?Math.min(1,(performance.now()-t0)/d):1;
      self._c={lng:from.lng+(to.lng-from.lng)*k,lat:from.lat+(to.lat-from.lat)*k};self._z=from.z+(z1-from.z)*k;
      self.fire('move',ex());self.fire('zoom',ex());
      if(k<1){self._anim=setTimeout(step,40);}else{self._anim=null;self.fire('zoomend',ex());self.fire('moveend',ex());self.fire('idle');}}
    if(d<=0){step();}else{self._anim=setTimeout(step,40);}
    return this;
  };
  P.flyTo=function(o,ev){return this._go(o,ev);};P.easeTo=function(o,ev){return this._go(o,ev);};P.jumpTo=function(o,ev){return this._go(o,ev,0);};
  P.panTo=function(c,o,ev){o=o||{};o.center=c;return this._go(o,ev);};P.fitBounds=function(){return this;};
  P.stop=function(){if(this._anim){clearTimeout(this._anim);this._anim=null;}return this;};P.isMoving=function(){return !!this._anim;};
  P.addSource=function(id,s){this._src[id]={_d:s&&s.data,setData:function(d){this._d=d;return this;},getClusterExpansionZoom:NOOP};return this;};
  P.getSource=function(id){return this._src[id];};P.removeSource=function(id){delete this._src[id];return this;};
  P.addLayer=function(l){if(l&&l.id)this._lay[l.id]=l;return this;};P.getLayer=function(id){return this._lay[id];};P.removeLayer=function(id){delete this._lay[id];return this;};
  P.moveLayer=P.setPaintProperty=P.setLayoutProperty=P.setFilter=P.setFog=P.setProjection=P.setTerrain=P.setLight=P.resize=function(){return this;};
  P.getPaintProperty=P.getLayoutProperty=function(){return undefined;};P.triggerRepaint=function(){};P.queryRenderedFeatures=P.querySourceFeatures=function(){return [];};
  P.isStyleLoaded=function(){return !!this._ok;};P.loaded=function(){return !!this._ok;};P.areTilesLoaded=function(){return true;};
  P.addControl=P.removeControl=function(){return this;};P.getContainer=function(){return this._ct;};P.getCanvas=function(){return this._cv;};P.getCanvasContainer=function(){return this._ct;};
  P.getStyle=function(){return {layers:[],sources:{}};};P.setStyle=function(){return this;};P.hasImage=function(){return false;};P.addImage=function(){return this;};P.loadImage=function(u,cb){if(cb)cb(null,null);};
  P.setMaxPitch=P.setMinZoom=P.setMaxZoom=P.setMaxBounds=P.setPadding=P.setBearing=P.setPitch=P.setZoom=P.setRenderWorldCopies=function(){return this;};P.getFreeCameraOptions=function(){return NOOP;};P.remove=function(){};
  function Marker(a){Ev.call(this);var o=(a&&a.nodeType)?{element:a}:(a||{});this._el=o.element||document.createElement('div');this._ll=[0,0];}
  Marker.prototype=Object.create(Ev.prototype);
  Marker.prototype.setLngLat=function(ll){this._ll=ll;return this;};Marker.prototype.getLngLat=function(){var l=this._ll;return {lng:Array.isArray(l)?l[0]:l.lng,lat:Array.isArray(l)?l[1]:l.lat};};
  Marker.prototype.addTo=function(m){try{(m.getContainer()||document.body).appendChild(this._el);}catch(e){}return this;};Marker.prototype.remove=function(){try{this._el.remove();}catch(e){}return this;};
  Marker.prototype.getElement=function(){return this._el;};Marker.prototype.setPopup=Marker.prototype.togglePopup=Marker.prototype.setOffset=Marker.prototype.setRotation=Marker.prototype.setDraggable=function(){return this;};
  function Popup(){Ev.call(this);this._el=document.createElement('div');this._el.className='mapboxgl-popup';}
  Popup.prototype=Object.create(Ev.prototype);Popup.prototype.setLngLat=function(){return this;};Popup.prototype.setHTML=function(h){this._el.innerHTML=h;return this;};
  Popup.prototype.setDOMContent=function(n){this._el.innerHTML='';this._el.appendChild(n);return this;};Popup.prototype.addTo=function(m){try{(m.getContainer()||document.body).appendChild(this._el);}catch(e){}this._open=true;return this;};
  Popup.prototype.remove=function(){try{this._el.remove();}catch(e){}this._open=false;this.fire('close');return this;};Popup.prototype.isOpen=function(){return !!this._open;};Popup.prototype.getElement=function(){return this._el;};
  Popup.prototype.setOffset=Popup.prototype.setMaxWidth=Popup.prototype.addClassName=function(){return this;};
  function NC(){}
  window.mapboxgl={Map:Map,Marker:Marker,Popup:Popup,NavigationControl:NC,GeolocateControl:NC,AttributionControl:NC,ScaleControl:NC,FullscreenControl:NC,LngLat:function(a,b){return {lng:a,lat:b};},LngLatBounds:function(){return NOOP;},accessToken:'',supported:function(){return true;},setRTLTextPlugin:function(){},prewarm:function(){},clearPrewarmedResources:function(){},version:'fake'};
})();
