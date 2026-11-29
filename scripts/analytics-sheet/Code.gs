const DOMAIN = 'mynewgear.cyou';
function setupAnalytics() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('設定') || ss.insertSheet('設定');
  if (sh.getLastRow() === 0) sh.getRange(1,1,4,2).setValues([['項目','値'],['GA4プロパティID',''],['GSCプロパティ','sc-domain:mynewgear.cyou'],['ホスト名',DOMAIN]]);
  ['GA4ページ','GSCページ','GSC検索語','ASPもしも','ASPアクセストレード','取得状況'].forEach(n=>{if(!ss.getSheetByName(n))ss.insertSheet(n);});
}
function refreshAnalytics() {
  setupAnalytics();
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  const c=ss.getSheetByName('設定').getRange(2,2,3,1).getDisplayValues().flat();
  const id=c[0].trim(), site=c[1].trim(), host=c[2].trim();
  if (!/^\d+$/.test(id)||host!==DOMAIN||!['sc-domain:'+DOMAIN,'https://'+DOMAIN+'/'].includes(site)) throw Error('設定シートのIDと対象サイトを確認してください');
  const end=new Date();end.setDate(end.getDate()-4);
  const start=new Date(end);start.setDate(start.getDate()-27);
  const fmt=d=>Utilities.formatDate(d,'Asia/Tokyo','yyyy-MM-dd');
  const from=fmt(start),to=fmt(end);
  const status=[];
  const call=(url,payload)=>{
    const r=UrlFetchApp.fetch(url,{method:'post',contentType:'application/json',headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()},payload:JSON.stringify(payload),muteHttpExceptions:true});
    if(r.getResponseCode()!==200)throw Error('HTTP '+r.getResponseCode()+'：API有効化・権限・IDを確認');
    return JSON.parse(r.getContentText());
  };
  const write=(name,headers,rows)=>{
    const sh=ss.getSheetByName(name);
    // Replace only dedicated report sheets after successful API retrieval.
    sh.clearContents();
    const values=[headers,...rows];
    sh.getRange(1,1,values.length,headers.length).setValues(values.map(row=>row.map(v=>typeof v==='string'&&/^[=+\-@]/.test(v)?"'"+v:v)));
    sh.setFrozenRows(1);
  };
  const run=(name,fn)=>{try{fn();status.push([name,'成功',from,to,new Date()]);}catch(e){status.push([name,String(e.message),from,to,new Date()]);}};
  run('GA4ページ',()=>{
    const rows=[];let offset=0;
    do{
      const r=call('https://analyticsdata.googleapis.com/v1beta/properties/'+id+':runReport',{dateRanges:[{startDate:from,endDate:to}],dimensions:[{name:'pagePath'}],metrics:[{name:'screenPageViews'},{name:'activeUsers'},{name:'sessions'}],dimensionFilter:{filter:{fieldName:'hostName',stringFilter:{matchType:'EXACT',value:host}}},limit:10000,offset});
      const batch=r.rows||[];
      batch.forEach(x=>rows.push([x.dimensionValues[0].value,...x.metricValues.map(m=>Number(m.value))]));
      offset+=batch.length;if(!batch.length||offset>=Number(r.rowCount||0))break;
      if(offset>=50000)throw Error('GA4行数上限。期間を短縮してください');
    }while(true);
    write('GA4ページ',['ページ','閲覧数','アクティブユーザー','セッション'],rows);
  });
  ['page','query'].forEach(dim=>run(dim==='page'?'GSCページ':'GSC検索語',()=>{
    const rows=[];let offset=0;
    do{
      const r=call('https://searchconsole.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(site)+'/searchAnalytics/query',{startDate:from,endDate:to,dimensions:[dim],type:'web',dataState:'final',rowLimit:25000,startRow:offset,dimensionFilterGroups:[{filters:[{dimension:'page',operator:'includingRegex',expression:'^https?://mynewgear\\.cyou(?:/|$)'}]}]});
      const batch=r.rows||[];
      batch.forEach(x=>rows.push([x.keys[0],x.clicks,x.impressions,x.ctr,x.position]));
      offset+=batch.length;if(batch.length<25000)break;
      if(offset>=50000)throw Error('GSC行数上限。期間を短縮してください');
    }while(true);
    write(dim==='page'?'GSCページ':'GSC検索語',[dim==='page'?'ページ':'検索語','クリック','表示','CTR','平均順位'],rows);
  }));
  write('取得状況',['対象','結果','開始日','終了日','取得日時'],status);
}
