// Standalone palette tokens adapted from the original Dortis header.
const palettes={
 'red-gold':['#230408','#45101e','#26050c','#ecd4c2','#fff9e3','#f4bf795c','#f5c98132','#ffce8824','#f3bf75','#ffba6234','#17040855'],
 'red-white':['#580613','#971128','#650b20','#fff4f5','#ffffff','#ffe1e76c','#ffe8ee29','#ffe6ed21','#ffd4dc','#ffd4dc42','#2600084b'],
 'yellow-white':['#fffef5','#fff5d9','#fffdf2','#5d4318','#44300e','#bc963765','#eed3979c','#f8e9c5b8','#b48828','#b4882830','#9f7b1624'],
 'black-white':['#0b0b0d','#292a30','#111114','#f1f2f4','#ffffff','#e6e8ee61','#ffffff28','#ffffff1b','#e7e9f1','#e7e9f13d','#02020466'],
 'ice-blue':['#fbfeff','#ecf8ff','#f8fdff','#315e7c','#1c4c70','#b9dbe9b8','#d7effbd6','#d9effac4','#69abd3','#69abd33c','#5b9cba20'],
 'seafoam-white':['#fbfffe','#edfcf9','#f8fffd','#366e70','#24595d','#b4ded9ba','#d9f4f0d6','#d9f4f0e9','#6ac4c0','#6ac4c040','#5b9cba20'],
 'silver-white':['#fbfeff','#f3f8fb','#f8fdff','#526c80','#344c62','#bdcdd9b8','#e4eef5e0','#e9f3f9e7','#91adc1','#91adc140','#5b9cba20'],
 'navy-white':['#fbfeff','#e9f3fd','#f8fdff','#375b81','#203e68','#a9c6e2bd','#d3e6f9e0','#d9ebfce5','#628dbb','#628dbb40','#5b9cba20']
}
const names=['from','mid','to','text','strong','line','tab','hover','light','glow','shadow']
export function headerTheme(palette){
 return Object.fromEntries(names.map((name,i)=>['--dh-'+name,(Object.hasOwn(palettes,palette)?palettes[palette]:palettes['red-gold'])[i]]))
}
export function headerProgress(index,count){
 return count>0?Math.min(1,Math.max(0,(index+1)/count)):0
}
// Only move the horizontal strip when the active item is clipped.
export function headerScrollLeft({scrollLeft,scrollWidth,clientWidth,outerLeft,outerRight,innerLeft,innerRight}){
 if(innerLeft>=outerLeft+8&&innerRight<=outerRight-8)return scrollLeft
 const center=scrollLeft+(innerLeft+innerRight-outerLeft-outerRight)/2
 return Math.max(0,Math.min(Math.max(0,scrollWidth-clientWidth),center))
}
