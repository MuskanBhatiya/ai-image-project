"use client";

import { useState } from "react";

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [caption, setCaption] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);
      setOriginalImage(URL.createObjectURL(file));
      setProcessedImage(null); // Reset previous results
      setCaption("");
      setError("");
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    setIsLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch("http://127.0.0.1:8000/process-image/", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Something went wrong with the server.");
      }

      const data = await response.json();
      setProcessedImage(data.image);
      setCaption(data.caption);
    } catch (err) {
      setError("Failed to process image. Make sure the backend server is running.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-12 font-sans">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-2">AI Image Processor</h1>
        <p className="text-lg text-gray-400">Remove the background and get an AI-generated caption!</p>
      </div>

      <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
        <input
          type="file"
          accept="image/png, image/jpeg"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
        />
        {originalImage && (
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full mt-4 px-4 py-2 bg-green-600 text-white font-bold rounded-lg disabled:bg-gray-500 hover:bg-green-700 transition-colors"
          >
            {isLoading ? "Processing..." : "✨ Process Image"}
          </button>
        )}
      </div>

      {error && <p className="mt-4 text-red-500 font-semibold">{error}</p>}

      {isLoading && (
        <div className="text-center">
          <p className="text-lg">AI is thinking... This can take a moment.</p>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mt-4"></div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4 text-gray-300">Original</h2>
          {originalImage ? (
            <img src={originalImage} alt="Original" className="rounded-lg shadow-md mx-auto" />
          ) : (
            <div className="w-full h-64 bg-gray-700 rounded-lg flex items-center justify-center"><p>Upload an image to start</p></div>
          )}
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4 text-gray-300">AI Processed</h2>
          {processedImage ? (
            <div>
              <img src={processedImage} alt="Processed" className="rounded-lg shadow-md mx-auto" />
              <p className="mt-4 p-3 bg-gray-900 rounded-lg text-lg italic text-white">
                <strong>AI Caption:</strong> "{caption}"
              </p>
            </div>
          ) : (
            <div className="w-full h-64 bg-gray-700 rounded-lg flex items-center justify-center"><p>Your result will appear here</p></div>
          )}
        </div>
      </div>
    </main>
  );
}