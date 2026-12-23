const STR = {
en: {
 title:'Parking helper', lead:'Practise reversing, or let the phone in your rear window watch for people and vehicles.',
 goSim:'Practise reversing', goSim2:'Drive a virtual van and learn the beeps', goCam:'Watch behind the car', goCam2:'Phone inside the rear window, camera facing back',
 goPhoto:'Test with a photo', goPhoto2:'Check what it recognises, before using the car', help:'How to set it up', back:'Back',
 off0:'Saving to this phone', off1:'Saved. Works without Internet.', offx:'Not fully saved yet. Connect to Wi-Fi and open again.', offp:'Preview: practice only. Camera warnings work in your own installed copy.',
 silence:'Silence never means the way is clear. It misses walls, posts, kerbs and small or hidden children. Always look for yourself.',
 lv:['Back to the wall','Between two cars','Someone walks past','The low post'],
 lt:['Stop with 0.4 to 1.0 m left behind you.','Steer into the bay, then stop 0.4 to 1.0 m from the wall.','Let the person pass, then stop 0.4 to 1.0 m from the wall.','A post stands behind you. Stop before you touch it.'],
 sensor:'Bumper sensor', camera:'Phone camera', rev:'Reverse', fwd:'Forward', again:'Start again', next:'Next level', done:'Finish here', steer:'Steering', straight:'Straighten',
 win:'Well parked: {d} m left.', far:'{d} m left. Go a little further back.', close:'{d} m left. That is too close.', out:'Not inside the bay yet.', hit:'Contact! You touched something.', postok:'Stopped in time: {d} m from the post.',
 nothing:'Nothing recognised', lookself:'Look for yourself', camNoWall:'The camera does not recognise walls or posts. Use the coloured lines.', behind:'{d} m',
 person:'Person', bike:'Bike or motorbike', car:'Vehicle', animal:'Animal', thing:'Object', wall:'Wall', post:'Post',
 setLines:'Set the lines', save:'Save lines', cancel:'Cancel', start:'Start warnings', stop:'Stop',
 setHow:'Put tape on the ground 1, 2 and 3 m behind the bumper, as wide as the car. Drag each line onto its tape. Drag the round ends to the car’s width.',
 setBad:'These lines do not fit flat ground. The gap from 1 to 2 m must look bigger than from 2 to 3 m.', needSet:'First set the lines with a tape measure.',
 same:'Has the phone moved since you set the lines? If so, set them again.', load:'Loading the detector. The first time can take a minute.', loadx:'The detector could not load. Connect to Wi-Fi once and open the app again.',
 camx:'The camera did not open. Allow camera access for this page, then try again.', under:'Too close to measure', stopw:'STOP', failw:'NOT WATCHING', fail2:'Picture or detector has stopped. Do not rely on it.',
 blind:'Cannot see closer than {d} m', speed:'One check: {ms} ms. At 3 km/h the car moves {cm} cm.', turned:'The picture shape has changed. Set the lines again.',
 pick:'Choose a photo', photoN:'{n} recognised', photo0:'Nothing recognised in this photo', bat:'Battery {n}%', batC:'charging', batL:'Low battery: plug the phone in first.', approx:'about {d} m', beyond:'far away',
 helpT:'Set-up for the car', helpL:['At home on Wi-Fi, open this page in Chrome on the Redmi and wait for “Saved”. Then use the Chrome menu: Add to Home screen.','Fix the Redmi inside the rear window, sideways, level, pointing down and back. It must not move.','With the car parked and the handbrake on, put tape on the ground 1, 2 and 3 m behind the bumper.','Open “Watch behind the car”, set the lines, then save.','Turn the volume right up and press Start warnings. A quiet tick every 3 seconds means it is still watching. No tick: do not rely on it.','Keep the Redmi plugged into a car USB charger with a long cable, and check that it charges while watching. Press Stop after parking, and take the phone out of the car: sun behind glass can overheat it.','Test first with a parked car or a friend standing well to the side, in an empty place, with the engine off.'],
 helpS:'What the sounds mean', helpB:['Slow beep: 2 to 3 m','Fast beep: 1 to 2 m','Very fast: less than 1 m, stop now','Double high beep: a person','Two low notes: the app has stopped watching','Three falling notes: battery below 20%']
},
zh: {
 title:'倒車小幫手', lead:'練習倒車，或把手機放在後車窗，幫忙留意後方的人與車。',
 goSim:'練習倒車', goSim2:'駕駛虛擬休旅車，熟悉警示聲', goCam:'看守車後', goCam2:'手機放在後車窗內，鏡頭朝後',
 goPhoto:'用照片測試', goPhoto2:'上車前，先看看它認得出什麼', help:'安裝與設定方法', back:'返回',
 off0:'正在存到這支手機', off1:'已存好，不需要網路也能使用。', offx:'尚未完整存好，請連上 Wi-Fi 後再開一次。', offp:'預覽版：只能練習。鏡頭警示要在您自己安裝的版本中使用。',
 silence:'沒有聲音不代表後方安全。它認不出牆壁、柱子、路緣，也可能漏掉幼童或被遮住的人。請務必親眼確認。',
 lv:['倒車靠牆','停在兩車之間','有人走過','矮柱'],
 lt:['停車時，車後保留 0.4 到 1.0 公尺。','轉方向盤倒入車格，離牆 0.4 到 1.0 公尺停下。','先讓行人通過，再離牆 0.4 到 1.0 公尺停下。','車後有一根柱子，碰到之前停下。'],
 sensor:'保險桿感測器', camera:'手機鏡頭', rev:'倒車', fwd:'前進', again:'重新開始', next:'下一關', done:'停在這裡', steer:'方向盤', straight:'回正',
 win:'停得很好：剩 {d} 公尺。', far:'還剩 {d} 公尺，可以再往後一點。', close:'只剩 {d} 公尺，太近了。', out:'車子還沒完全進入車格。', hit:'碰到了！', postok:'及時停下：離柱子 {d} 公尺。',
 nothing:'沒有認出任何東西', lookself:'請親眼確認', camNoWall:'鏡頭認不出牆壁和柱子，請看彩色距離線。', behind:'{d} 公尺',
 person:'行人', bike:'自行車或機車', car:'車輛', animal:'動物', thing:'物品', wall:'牆壁', post:'柱子',
 setLines:'設定距離線', save:'儲存', cancel:'取消', start:'開始警示', stop:'停止',
 setHow:'在保險桿後方 1、2、3 公尺的地面貼上膠帶，寬度與車身相同。把每條線拖到對應的膠帶上，再把圓點拖到車身寬度。',
 setBad:'這些線不符合平坦地面。1 到 2 公尺的間距，看起來應該比 2 到 3 公尺大。', needSet:'請先用捲尺設定距離線。',
 same:'設定後手機有移動過嗎？如果有，請重新設定。', load:'正在載入辨識程式，第一次可能需要一分鐘。', loadx:'無法載入辨識程式。請連上 Wi-Fi 一次，再重新開啟。',
 camx:'無法開啟鏡頭。請允許本網頁使用相機，再試一次。', under:'太近，無法測量', stopw:'停車', failw:'沒有在看守', fail2:'畫面或辨識已停止，請勿依賴。',
 blind:'看不到 {d} 公尺以內的地方', speed:'每次檢查 {ms} 毫秒，時速 3 公里時車子會移動 {cm} 公分。', turned:'畫面比例改變了，請重新設定距離線。',
 pick:'選擇照片', photoN:'認出 {n} 個', photo0:'這張照片沒有認出任何東西', bat:'電量 {n}%', batC:'充電中', batL:'電量不足：請先接上充電器。', approx:'約 {d} 公尺', beyond:'很遠',
 helpT:'車上設定', helpL:['在家連上 Wi-Fi，用 Redmi 的 Chrome 開啟本頁，等到顯示「已存好」，再從 Chrome 選單選「加到主畫面」。','把 Redmi 橫放固定在後車窗內，保持水平，朝後下方拍攝，不可移動。','車子停好、拉起手煞車，在保險桿後方 1、2、3 公尺的地面貼上膠帶。','開啟「看守車後」，設定距離線並儲存。','音量開到最大，按「開始警示」。每 3 秒有一聲輕輕的滴答，表示仍在看守；沒有滴答聲就不要依賴它。','用長線把 Redmi 接到車用 USB 充電器，並確認看守時仍在充電。停好車後按「停止」，並把手機帶下車，後車窗的日曬可能使手機過熱。','先在空曠處熄火測試，用停好的車，或請朋友站在遠離車後的側邊。'],
 helpS:'聲音的意思', helpB:['慢嗶聲：2 到 3 公尺','快嗶聲：1 到 2 公尺','急促嗶聲：不到 1 公尺，立刻停車','高音雙嗶：有人','兩聲低音：程式已停止看守','三聲下降音：電量低於 20%']
}};
let LANG = 'en';
try { LANG = localStorage.getItem('ph-lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en'); } catch (e) {}
if (!STR[LANG]) LANG = 'en';
const T = (k, o = {}) => { const v = STR[LANG][k]; return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (_, n) => o[n]) : v; };
