const express = require('express');
const { authenticateToken, requireAuth } = require('../middleware/auth');
const { upload, handleUploadError, getFileUrl, deleteFile } = require('../utils/upload');

const router = express.Router();

// @route   POST /api/upload/image
// @desc    Subir imagen
// @access  Private (Auth required)
router.post('/image', authenticateToken, requireAuth, upload.single('image'), handleUploadError, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionó ningún archivo'
      });
    }

    const fileUrl = getFileUrl(req, req.file.filename);

    res.json({
      success: true,
      message: 'Imagen subida exitosamente',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: fileUrl
      }
    });

  } catch (error) {
    console.error('Error subiendo imagen:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   POST /api/upload/images
// @desc    Subir múltiples imágenes
// @access  Private (Auth required)
router.post('/images', authenticateToken, requireAuth, upload.array('images', 10), handleUploadError, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionaron archivos'
      });
    }

    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      url: getFileUrl(req, file.filename)
    }));

    res.json({
      success: true,
      message: `${uploadedFiles.length} imagen(es) subida(s) exitosamente`,
      data: {
        files: uploadedFiles,
        count: uploadedFiles.length
      }
    });

  } catch (error) {
    console.error('Error subiendo imágenes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   DELETE /api/upload/:filename
// @desc    Eliminar archivo
// @access  Private (Auth required)
router.delete('/:filename', authenticateToken, requireAuth, (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = `${process.env.UPLOAD_PATH || './uploads'}/${filename}`;

    const deleted = deleteFile(filePath);

    if (deleted) {
      res.json({
        success: true,
        message: 'Archivo eliminado exitosamente'
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Archivo no encontrado'
      });
    }

  } catch (error) {
    console.error('Error eliminando archivo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   GET /api/upload/info
// @desc    Obtener información de configuración de uploads
// @access  Private (Auth required)
router.get('/info', authenticateToken, requireAuth, (req, res) => {
  try {
    const maxFileSize = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const maxFiles = 10;

    res.json({
      success: true,
      data: {
        maxFileSize,
        maxFileSizeMB: Math.round(maxFileSize / (1024 * 1024)),
        allowedTypes,
        maxFiles,
        uploadPath: process.env.UPLOAD_PATH || './uploads'
      }
    });

  } catch (error) {
    console.error('Error obteniendo información de uploads:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
