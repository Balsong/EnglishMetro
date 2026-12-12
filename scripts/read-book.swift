import Foundation
import PDFKit
import Vision
import AppKit
let args = CommandLine.arguments
let document = PDFDocument(url: URL(fileURLWithPath: args[1]))!
print("Pages: \(document.pageCount)")
let pages = args.contains("--remaining") ? (1...document.pageCount).map { String($0) } : Array(args.dropFirst(2))
for argument in pages {
    let index = Int(argument)! - 1
    if FileManager.default.fileExists(atPath: "private/book-analysis/page-\(index + 1).txt") { continue }
    guard let page = document.page(at: index) else { continue }
    let image = page.thumbnail(of: NSSize(width: 1600, height: 2200), for: .mediaBox)
    var rect = CGRect(origin: .zero, size: image.size)
    guard let cgImage = image.cgImage(forProposedRect: &rect, context: nil, hints: nil) else { continue }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["en-GB"]
    try VNImageRequestHandler(cgImage: cgImage).perform([request])
    let text = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: "\n")
    try text.write(toFile: "private/book-analysis/page-\(index + 1).txt", atomically: true, encoding: .utf8)
    let bitmap = NSBitmapImageRep(cgImage: cgImage)
    try bitmap.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "private/book-analysis/page-\(index + 1).png"))
    print("Page \(index + 1): \(text.prefix(130))")
}
