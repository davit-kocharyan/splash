/** Face the shoal's visible travel, including camera parallax. */
export function shoalHeading(direction:number,swimSpeed:number,cameraSpeed:number,parallax:number){
 const velocity=direction*swimSpeed-cameraSpeed*parallax;
 return Math.abs(velocity)<.01?direction:Math.sign(velocity);
}
