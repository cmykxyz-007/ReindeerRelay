// Off-screen system WebKit compatibility probe. This uses neither Safari's windows nor its data store.
import Foundation
import WebKit
import AppKit
import CryptoKit

let entry = URL(fileURLWithPath: CommandLine.arguments[1]).standardizedFileURL
let digest = SHA256.hash(data:try Data(contentsOf:entry)).map{String(format:"%02x",$0)}.joined()
let app=NSApplication.shared
app.setActivationPolicy(.prohibited)
let config=WKWebViewConfiguration()
config.websiteDataStore = .nonPersistent()
let preload="""
window.issues=[];window.sinks=0;window.pending=[];window.t=100;
window.addEventListener('error', e=>issues.push(e.message));
window.addEventListener('unhandledrejection',e=>issues.push(String(e.reason)));
const orig=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=fn=>fn.name==='frame'?pending.push(fn):orig(fn);
window.step=ms=>{const end=t+ms;do{if(pending.length!==1)throw Error('frame count '+pending.length);t=Math.min(t+75,end);const next=pending.splice(0);next.forEach(cb=>cb(t))}while(t<end)};
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...rest){
 if(typeof OfflineAudioContext!=='undefined'&&this.context instanceof OfflineAudioContext)return connect.call(this,dest,...rest);
 if(dest===this.context.destination){let zero=this.context.createGain();zero.gain.value=0;connect.call(zero,dest);sinks++;return connect.call(this,zero,...rest)}
 return connect.call(this,dest,...rest);
};
window.safeSinkInstalled=true;
"""
config.userContentController.addUserScript(WKUserScript(source:preload,injectionTime:.atDocumentStart,forMainFrameOnly:true))
let web = WKWebView(frame:NSRect(x:0,y:0,width:1280,height:720),configuration:config)
// Never ordered on screen: it only gives native mouse events a coordinate space.
let host=NSWindow(contentRect:NSRect(x:0,y:0,width:1280,height:720),styleMask:.borderless,backing:.buffered,defer:false)
host.contentView=web
func mouse(_ type:NSEvent.EventType,_ x:Double,_ y:Double)->NSEvent{
    NSEvent.mouseEvent(with:type,location:NSPoint(x:x,y:720-y),modifierFlags:[],timestamp:ProcessInfo.processInfo.systemUptime,windowNumber:host.windowNumber,context:nil,eventNumber:0,clickCount:1,pressure:type == .leftMouseUp ? 0 : 1)!
}
func nativeDrag(_ summary:String){
    let setup="document.querySelector('[data-action=back]').click();step(0);document.querySelector('[data-action=home]').click();for(const id of ['play','team','start']){document.querySelector('[data-action='+id+']').click();step(0)};window.trusted=[];document.querySelector('#stage').addEventListener('pointerup',e=>trusted.push(e.isTrusted));document.body.dataset.scene"
    web.evaluateJavaScript(setup){out,error in
        guard out as? String == "aim" else {print("drag setup failed",out ?? "nil",error ?? "");exit(8)}
        web.mouseDown(with:mouse(.leftMouseDown,195,445))
        for n in 1...8 {web.mouseDragged(with:mouse(.leftMouseDragged,195-118*Double(n)/8,445+106*Double(n)/8))}
        web.mouseUp(with:mouse(.leftMouseUp,77,551))
        DispatchQueue.main.asyncAfter(deadline:.now()+0.8){
            web.evaluateJavaScript("(()=>{const launched=document.body.dataset.scene;step(4000);return JSON.stringify({launched,landed:document.body.dataset.scene,trusted,issues,sinks})})()"){out,error in
                let text=out as? String ?? "no result"
                let ok=text.contains("\"launched\":\"flight\"") && text.contains("\"landed\":\"success\"") && text.contains("\"trusted\":[true]") && text.contains("\"issues\":[]")
                print(ok ? "PASS" : "FAIL","system WKWebView",entry.path,digest);print(" clicks",summary);print(" native drag",text,error.map{"\($0)"} ?? "")
                exit(ok ? 0 : 9)
            }
        }
    }
}
let script="""
(() => {
 function expect(what){if(document.body.dataset.scene!==what)throw Error('expected '+what+', got '+document.body.dataset.scene+' '+issues.join(';'))}
 function click(id){const el=document.querySelector('[data-action="'+id+'"]');if(!el)throw Error('missing '+id);el.click();step(0)}
 if(!safeSinkInstalled||document.title!=='Reindeer Relay')throw Error('bad source');
 expect('home');step(0);const size=document.querySelector('#stage').toDataURL().length;if(size<200000)throw Error('empty stage');
 click('play');click('start');expect('aim');click('fly');step(4000);expect('success');click('next');click('fly');step(4000);expect('miss');click('assist');click('fly');step(4000);expect('success');click('next');click('pause');click('quit');click('confirm');expect('home');
 click('language');click('play');click('cup');click('short');click('start');for(let i=0;i<6;i++){click('fly');step(4000);click('next')}expect('finish');
 const verdict=document.querySelector('h2').textContent;if(!verdict.includes('Empate'))throw Error(verdict);
 click('card');const bytes=document.querySelector('#card').toDataURL().length;if(bytes<200000)throw Error('empty card');
 if(issues.length)throw Error(issues.join(';'));
 return JSON.stringify({screen:document.body.dataset.scene,lang:document.documentElement.lang,verdict,canvas:size,card:bytes,guard:safeSinkInstalled,sinks,errors:issues});
})()
"""
final class Observer: NSObject, WKNavigationDelegate {
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard webView.url?.standardizedFileURL == entry else { print("entry mismatch");exit(2) }
        webView.evaluateJavaScript(script) { out, error in
            if let error=error{print("WebKit error",error);exit(3)}
            guard let summary=out as? String else {print("no result");exit(4)}
            nativeDrag(summary)
        }
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!,withError error: Error){print(error);exit(5)}
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,withError error: Error){print(error);exit(6)}
}
let observer=Observer();web.navigationDelegate=observer
web.loadFileURL(entry,allowingReadAccessTo:entry)
DispatchQueue.main.asyncAfter(deadline:.now()+40){print("WebKit probe timed out");exit(7)}
RunLoop.main.run()