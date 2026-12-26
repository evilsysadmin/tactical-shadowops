// Visible game-credit price stays readable even when its buy button is disabled.
export function marketPriceLabel(id,price,basic=false){
 const label=document.createElement('div');label.className='market-price';label.dataset.marketPrice=id;
 if(basic){label.dataset.basic='true';label.textContent='Dotación básica';return label;}
 if(!Number.isFinite(price)){label.hidden=true;return label;}
 const caption=document.createElement('small');caption.textContent='Precio ';
 const amount=document.createElement('span');amount.textContent=price+' CR';
 label.append(caption,amount);return label;
}
