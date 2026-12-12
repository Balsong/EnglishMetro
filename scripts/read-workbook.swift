import Foundation
import PDFKit
import Vision
import AppKit

let source = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "assets/WB A2.pdf"
let destination = "private/workbook"
guard let document = PDFDocument(url: URL(fileURLWithPath: source)) else { fatalError("Cannot open workbook PDF") }
try FileManager.default.createDirectory(atPath: destination, withIntermediateDirectories: true)
for index in 0..<document.pageCount {
    guard let page = document.page(at: index) else { continue }
    let textPath = "\(destination)/page-\(index + 1).txt"
    let imagePath = "\(destination)/page-\(index + 1).png"
    let needsText = (try? String(contentsOfFile: textPath, encoding: .utf8).isEmpty) ?? true
    if !needsText && FileManager.default.fileExists(atPath: imagePath) { continue }
    let image = page.thumbnail(of: NSSize(width: 1800, height: 2400), for: .mediaBox)
    var rect = CGRect(origin: .zero, size: image.size)
    guard let cgImage = image.cgImage(forProposedRect: &rect, context: nil, hints: nil) else { continue }
    if needsText {
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.recognitionLanguages = ["en-GB"]
        try VNImageRequestHandler(cgImage: cgImage).perform([request])
        let observations = request.results ?? []
        let text = observations.compactMap { $0.topCandidates(1).first?.string }.joined(separator: "\n")
        try text.write(toFile: textPath, atomically: true, encoding: .utf8)
        let layout: [[String:Any]] = observations.compactMap { observation in
            guard let candidate = observation.topCandidates(1).first else { return nil }
            return ["text": candidate.string, "confidence": candidate.confidence, "x": observation.boundingBox.minX, "y": observation.boundingBox.minY, "width": observation.boundingBox.width, "height": observation.boundingBox.height]
        }
        try JSONSerialization.data(withJSONObject: layout).write(to: URL(fileURLWithPath: "\(destination)/page-\(index + 1)-layout.json"))
    }
    if !FileManager.default.fileExists(atPath: imagePath) {
        let bitmap = NSBitmapImageRep(cgImage: cgImage)
        try bitmap.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: imagePath))
    }
    FileHandle.standardOutput.write(Data("Workbook page \(index + 1)/\(document.pageCount) ready\n".utf8))
}
