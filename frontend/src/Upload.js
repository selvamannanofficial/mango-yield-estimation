import React, { useState } from 'react';
import JSZip from 'jszip';
import { useLocation } from "react-router-dom";
import { Container, Row, Col, Button, Form, Card, Modal } from 'react-bootstrap';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { FaTimes, FaFileArchive } from 'react-icons/fa';
import './Upload.css';

function Upload() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showNonImageModal, setShowNonImageModal] = useState(false);
  const [nonImageSummary, setNonImageSummary] = useState({ directFiles: [], zipFiles: {} });
  const [pendingImageFiles, setPendingImageFiles] = useState([]);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState('');
  const [showProceedButton, setShowProceedButton] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState(new Set());
  const navigate = useNavigate();
  const location = useLocation();

  const handleUploadRedirect = () => {
    // Filter and prepare the image files for preview
    const imageFiles = uploadedFiles.filter(file => file.isImage);
    // Navigate to settings page with selected files
    navigate('/settings', {
      state: { 
        files: imageFiles,
        session: location.state?.session, // Pass the session from the previous page if available
      },
    });
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    handleFiles(files);
  };

  const onDrop = (acceptedFiles) => {
    handleFiles(acceptedFiles);
  };

  const handleFiles = async (files) => {
    let newUploadedFiles = [];
    let directNonImages = [];
    let zipNonImages = {};
  
    for (let file of files) {
      if (file.name.endsWith('.zip')) {
        newUploadedFiles.push({
          name: file.name,
          type: 'zip',
          size: file.size,
          path: '/path/to/zip/icon.png',
          isImage: false,
          id: Date.now() + Math.random(),
        });
  
        const zip = new JSZip();
        const zipContent = await zip.loadAsync(file);
        const currentZipNonImages = [];
  
        await Promise.all(
          Object.keys(zipContent.files).map(async (filename) => {
            const entry = zipContent.files[filename];
            if (!entry.dir) {
              const isImage = /\.(jpg|jpeg|png|gif|bmp|webp|tiff)$/i.test(entry.name);
              if (isImage) {
                const fileBlob = await entry.async('blob');
                newUploadedFiles.push({
                  name: `${file.name} → ${entry.name}`,
                  type: 'image',
                  size: fileBlob.size,
                  path: URL.createObjectURL(fileBlob),
                  isImage: true,
                  id: Date.now() + Math.random(),
                });
              } else {
                currentZipNonImages.push(entry.name);
              }
            }
          })
        );
  
        if (currentZipNonImages.length > 0) {
          zipNonImages[file.name] = currentZipNonImages;
        }
      } else {
        const isImage = /\.(jpg|jpeg|png|gif|bmp|webp|tiff)$/i.test(file.name);
        if (isImage) {
          newUploadedFiles.push({
            name: file.name,
            type: 'image',
            size: file.size,
            path: URL.createObjectURL(file),
            isImage: true,
            id: Date.now() + Math.random(),
          });
        } else {
          directNonImages.push(file.name);
        }
      }
    }
  
    if (directNonImages.length > 0 || Object.keys(zipNonImages).length > 0) {
      setPendingImageFiles(newUploadedFiles.filter(file => file.isImage));
      setNonImageSummary({
        directFiles: directNonImages,
        zipFiles: zipNonImages,
      });
      setShowNonImageModal(true);
    } else {
      setUploadedFiles((prev) => [...prev, ...newUploadedFiles.filter(f => f.isImage)]);
    }
  };

  const handleProceed = () => {
    setUploadedFiles((prev) => [...prev, ...pendingImageFiles]);
    setPendingImageFiles([]);
    setNonImageSummary({ directFiles: [], zipFiles: {} });
    setShowNonImageModal(false);
  };

  const handleCancel = () => {
    setPendingImageFiles([]);
    setNonImageSummary({ directFiles: [], zipFiles: {} });
    setShowNonImageModal(false);
  };

  const handleRemoveFile = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = uploadedFiles.filter((_, i) => i !== index);
    setUploadedFiles(updated);

    const imageFiles = updated.filter(file => file.isImage && file.type === 'image');
    const fromZip = imageFiles.filter(file => file.name.includes('→')).length;
    const fromDirect = imageFiles.length - fromZip;

    setUploadSuccessMessage(`Successfully uploaded ${imageFiles.length} image(s): ${fromDirect} from direct files and ${fromZip} from ZIPs.`);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (uploadedFiles.length > 0) {
      setIsUploading(true);
      setUploadSuccessMessage('');
      setShowProceedButton(false);

      setTimeout(() => {
        const imageFiles = uploadedFiles.filter(file => file.isImage && file.type === 'image');
        const fromZip = imageFiles.filter(file => file.name.includes('→')).length;
        const fromDirect = imageFiles.length - fromZip;

        setUploadSuccessMessage(`Successfully uploaded ${imageFiles.length} image(s): ${fromDirect} from direct files and ${fromZip} from ZIPs.`);
        setIsUploading(false);
        setShowProceedButton(true);
      }, 1500);
    } else {
      setUploadSuccessMessage('Please select files to upload.');
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: ['image/*', '.zip'],
    multiple: true,
  });

  const handleSelectAll = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const allFileIds = new Set(uploadedFiles.map(file => file.id));
    setSelectedFiles(allFileIds);
  };

  const handleDeleteSelected = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const remainingFiles = uploadedFiles.filter(file => !selectedFiles.has(file.id));
    setUploadedFiles(remainingFiles);
    setSelectedFiles(new Set());
    const imageFiles = remainingFiles.filter(file => file.isImage && file.type === 'image');
    const fromZip = imageFiles.filter(file => file.name.includes('→')).length;
    const fromDirect = imageFiles.length - fromZip;
    setUploadSuccessMessage(`Successfully uploaded ${imageFiles.length} image(s): ${fromDirect} from direct files and ${fromZip} from ZIPs.`);
  };

  const handleFileSelect = (e, fileId) => {
    const updatedSelection = new Set(selectedFiles);
    if (updatedSelection.has(fileId)) {
      updatedSelection.delete(fileId);
    } else {
      updatedSelection.add(fileId);
    }
    setSelectedFiles(updatedSelection);
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow-lg p-4">
            <Card.Body>
              <h2 className="text-center">Upload Files</h2>
              <Form onSubmit={handleUpload}>
                <div {...getRootProps()} className="dropzone-area mb-3">
                  <input {...getInputProps()} />
                  {uploadedFiles.length === 0 ? (
                    <p>Drag and drop files here, or click to select</p>
                  ) : (
                    <>
                      <div className="d-flex justify-content-between mb-3">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={(e) => handleSelectAll(e)}
                          disabled={uploadedFiles.length === selectedFiles.size}
                        >
                          Select All
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={(e) => handleDeleteSelected(e)}
                          disabled={selectedFiles.size === 0}
                        >
                          Delete Selected
                        </Button>
                      </div>
                      <ul className="file-list">
                        {uploadedFiles.map((file, index) => (
                          <li key={index} className="file-info">
                            <div>
                              <input
                                type="checkbox"
                                checked={selectedFiles.has(file.id)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFileSelect(e, file.id);
                                }
                                }
                              />
                            </div>
                            <div>
                              <FaFileArchive className="file-icon" />
                              <span className="file-name">{file.name}</span>
                              <span className="file-size">
                                {(file.size / 1024).toFixed(2)} KB
                              </span>
                            </div>
                            <FaTimes
                              className="cancel-icon"
                              onClick={(e) => handleRemoveFile(e, index)}
                            />
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                <Form.Group controlId="fileUpload" className="mb-3">
                  <Form.Label>Choose files to upload</Form.Label>
                  <Form.Control
                    type="file"
                    multiple
                    accept="image/*,.zip"
                    onChange={handleFileChange}
                  />
                </Form.Group>

                <Button variant="primary" type="submit" className="w-100">
                  Upload Files
                </Button>
              </Form>

              {isUploading && (
                <div className="text-center my-3">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Uploading...</span>
                  </div>
                </div>
              )}

              {uploadSuccessMessage && (
                <div className={`mt-3 ${uploadSuccessMessage.includes('Successfully') ? 'text-success' : 'text-danger'}`}>
                  {uploadSuccessMessage}
                </div>
              )}

              {/* Show image previews if any images are uploaded */}
              {uploadedFiles.length > 0 && (
                <div className="image-previews mt-3">
                  <h5>Image Previews:</h5>
                  <div className="d-flex flex-wrap">
                    {uploadedFiles.map((file, index) => (
                      file.isImage && (
                        <div key={index} className="image-preview">
                          <img
                            src={file.path}
                            alt={`Preview of ${file.name}`}
                            className="preview-img"
                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                          />
                        </div>
                      )
                    ))}
                  </div>
                </div>
              )}

              {uploadedFiles.length === 0 && (
                <div className="mt-3 text-center">No images uploaded</div>
              )}

              {showProceedButton && (
                <Button
                  variant="success"
                  className="w-100 mt-3"
                  onClick={() => handleUploadRedirect()}
                >
                  Proceed to Next
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal */}
      <Modal show={showNonImageModal} onHide={handleCancel}>
        <Modal.Header closeButton>
          <Modal.Title>Non-image Files Found</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            Some non-image files were detected:
          </p>
          <ul>
            {nonImageSummary.directFiles.map((file, index) => (
              <li key={index}>{file}</li>
            ))}
          </ul>
          <p>Do you want to proceed with the upload of the image files?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleProceed}>
            Proceed
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default Upload;