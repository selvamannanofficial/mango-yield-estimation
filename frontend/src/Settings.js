import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaImages } from "react-icons/fa";
import { Button, Form } from "react-bootstrap";
import Slider from 'rc-slider';
import './Settings.css';
import 'rc-slider/assets/index.css';

const Settings = () => {
    const location = useLocation();
    const uploadedFiles = location.state?.files || [];
    const session = location.state?.session || "";
    const [processing, setProcessing] = useState(false);
    const [resultsReady, setResultsReady] = useState(false);
    const [modelResults, setModelResults] = useState(null);

    const [selectedOptions, setSelectedOptions] = useState({
        detection: false,
        ripeness: false,
        health: false,
    });

    const [selectedModel, setSelectedModel] = useState("resnet_50");
    const [threshold, setThreshold] = useState(50);
    const [uploadedImageURLs, setUploadedImageURLs] = useState([]);

    const navigate = useNavigate();

    async function convertBlobToFile(blobUrl, fileName) {
        const res = await fetch(blobUrl);
        const blob = await res.blob();
        return new File([blob], fileName, { type: blob.type });
    }

    useEffect(() => {
        console.log("Uploaded Files:", uploadedFiles);

        if (Array.isArray(uploadedFiles)) {
            console.log("uploadedFiles is an array.");
            console.log(`${uploadedFiles.length} files uploaded.`);
        } else {
            console.log("uploadedFiles is not an array.");
        }

        try {
            const imageUrls = uploadedFiles
                .filter(file => file.path && file.path.startsWith("blob:"))
                .map(file => file.path);

            console.log("Generated image URLs:", imageUrls);
            setUploadedImageURLs(imageUrls);
        } catch (error) {
            console.error("Error creating object URLs:", error);
        }

        if (session) {
            setSelectedOptions((prev) => ({
                ...prev,
                [session]: true,
            }));
        }

        console.log("Images SENT:", uploadedFiles);
        console.log("Uploaded Files (raw):", uploadedFiles);
        uploadedFiles.forEach((file, idx) => {
            console.log(`File[${idx}]`, file);
            if (file?.file instanceof File) {
                console.log(`✅ File[${idx}] is a valid File object:`, file.file.name);
            } else {
                console.warn(`❌ File[${idx}] is NOT a valid File object.`);
            }
        });

        return () => {
            uploadedImageURLs.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [session, uploadedFiles]);

    const handleChange = (e) => {
        const { name, checked } = e.target;
        setSelectedOptions((prev) => ({
            ...prev,
            [name]: checked,
        }));
    };

    const handleModelChange = (e) => {
        setSelectedModel(e.target.value);
    };

    const handleSliderChange = (value) => {
        setThreshold(value);
    };

    const handleSubmit = async () => {
        setProcessing(true);
        setResultsReady(false);

        const effectiveOptions = {
            ...selectedOptions,
            detection:
                selectedOptions.detection ||
                selectedOptions.ripeness ||
                selectedOptions.health,
        };

        try {
            const formData = new FormData();

            // Convert the uploaded blob URLs to actual File objects
            for (const file of uploadedFiles) {
                if (file?.path) {
                    console.log(`Converting blob URL: ${file.path}`);
                    const fileObj = await convertBlobToFile(file.path, file.name);
                    formData.append("image_keys", fileObj); // append the File object
                } else {
                    console.warn("No file path found for:", file);
                }
            }

            formData.append("options", JSON.stringify(effectiveOptions));
            formData.append("model", selectedModel);
            formData.append("threshold", threshold);

            
            console.log("Sending request to backend...");
            for (let [key, value] of formData.entries()) {
                console.log(`FormData: ${key} =`, value instanceof File ? `File(${value.name})` : value);
            }
            const response = await fetch("http://localhost:5000/process", {
                method: "POST",
                body: formData,
              });
              
              if (!response.ok) {
                throw new Error("Failed to process images");
              }
              
              const data = await response.json();
              console.log("Response from server:", data);
              
              if (data && data.status === "success" && Array.isArray(data.results)) {
                // Format the results based on the server's response
                const formattedResults = data.results.map((item) => ({
                  filename: item.filename,
                  annotatedImage: item.annotated_image ? `data:image/jpeg;base64,${item.annotated_image}` : null, // Assuming the image is base64 encoded
                  mangoes: item.mangoes || [], // Assuming 'mangoes' is an array containing the detected mango details
                  metadata: item.metadata || {}, // Assuming metadata includes additional information like labels, confidence, etc.
                }));
              
                // Update the state with the formatted results
                setModelResults(formattedResults);
                setResultsReady(true);
              } else {
                console.error("Unexpected response format:", data);
                throw new Error("Server responded with unexpected format");
              }
              
        } catch (error) {
            console.error("Error:", error);
            alert("Something went wrong while processing images.");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="text-center mb-4">
                <FaImages size={60} />
                <h4 className="mt-2">
                    {uploadedFiles.length > 0 ? `${uploadedFiles.length} images uploaded` : "No images uploaded"}
                </h4>
            </div>

            <Form>
                <Form.Check
                    type="checkbox"
                    label="Mango Detection"
                    name="detection"
                    checked={selectedOptions.detection}
                    onChange={handleChange}
                />
                <Form.Check
                    type="checkbox"
                    label="Ripeness Detection"
                    name="ripeness"
                    checked={selectedOptions.ripeness}
                    onChange={handleChange}
                />
                <Form.Check
                    type="checkbox"
                    label="Health Detection"
                    name="health"
                    checked={selectedOptions.health}
                    onChange={handleChange}
                />

                <Form.Group controlId="modelSelect" className="mt-3">
                    <Form.Label>Select Model</Form.Label>
                    <Form.Control as="select" value={selectedModel} onChange={handleModelChange}>
                        <option value="resnet_50">Faster-RCNN with ResNet50</option>
                        <option value="resnet_18">Faster-RCNN with ResNet18</option>
                        <option value="yolov8n">YOLOV8s</option>
                        <option value="yolov8s">YOLOV8n</option>
                    </Form.Control>
                </Form.Group>

                <Form.Group className="mt-3">
                    <Form.Label>Set Threshold</Form.Label>
                    <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={threshold}
                        onChange={handleSliderChange}
                        tooltipVisible
                    />
                    <div className="text-center mt-2">{`Threshold: ${threshold}`}</div>
                </Form.Group>

                <Button
                    className="mt-3"
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={uploadedFiles.length === 0 || processing}
                >
                    {processing ? "Processing..." : "Start Processing"}
                </Button>

                {resultsReady && (
                    <Button
                        className="mt-3 ms-3"
                        variant="success"
                        onClick={() =>
                            navigate("/results", {
                                state: {
                                    results: modelResults,
                                    uploadedImageURLs,
                                    selectedOptions,
                                    selectedModel,
                                    threshold,
                                },
                            })
                        }
                    >
                        View Results
                    </Button>
                )}
            </Form>
        </div>
    );
};

export default Settings;
