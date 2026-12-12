import AppKit
import Foundation
let sizes = [("icon-192",192),("icon-512",512),("maskable-512",512),("apple-touch-icon",180)]
for (name,size) in sizes {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    let context = NSGraphicsContext(bitmapImageRep: rep)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = context
    context.cgContext.scaleBy(x: CGFloat(size)/512, y: CGFloat(size)/512)
    NSColor(calibratedRed: 39/255, green: 75/255, blue: 200/255, alpha: 1).setFill()
    NSBezierPath(rect: NSRect(x:0,y:0,width:512,height:512)).fill()
    NSColor.white.setStroke()
    let mark = NSBezierPath()
    mark.lineWidth = 46
    mark.lineCapStyle = .square
    mark.lineJoinStyle = .miter
    mark.move(to:NSPoint(x:139,y:148))
    mark.line(to:NSPoint(x:139,y:351))
    mark.line(to:NSPoint(x:256,y:226))
    mark.line(to:NSPoint(x:373,y:351))
    mark.line(to:NSPoint(x:373,y:148))
    mark.stroke()
    NSGraphicsContext.restoreGraphicsState()
    try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"public/icons/\(name).png"))
}
