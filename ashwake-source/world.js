export const areaScale=3
export const mapScale=Math.sqrt(areaScale)
export const roadScale=3
export const mapWidth=312*mapScale
export const mapDepth=200*mapScale
export const halfWidth=mapWidth/2
export const halfDepth=mapDepth/2
export const mapPoint=(east,south)=>[east*mapScale,south*mapScale]
