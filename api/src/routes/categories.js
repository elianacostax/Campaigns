const express = require('express');
const { prisma } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateCreateCategory, validateUpdateCategory, validateId, validatePagination } = require('../middleware/validation');
const { getPaginationParams, getPaginationMeta } = require('../utils/helpers');

const router = express.Router();

// @route   GET /api/categories
// @desc    Obtener lista de categorías
// @access  Public
router.get('/', validatePagination, async (req, res) => {
  try {
    const { page, limit, skip, take } = getPaginationParams(req.query.page, req.query.limit);
    const { search, isActive } = req.query;

    // Construir filtros
    const where = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    // Obtener categorías
    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        include: {
          _count: {
            select: {
              posts: true
            }
          }
        },
        orderBy: { name: 'asc' },
        skip,
        take
      }),
      prisma.category.count({ where })
    ]);

    const pagination = getPaginationMeta(total, page, limit);

    res.json({
      success: true,
      data: {
        categories,
        pagination
      }
    });

  } catch (error) {
    console.error('Error obteniendo categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   GET /api/categories/:id
// @desc    Obtener categoría por ID
// @access  Public
router.get('/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            posts: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    res.json({
      success: true,
      data: { category }
    });

  } catch (error) {
    console.error('Error obteniendo categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   POST /api/categories
// @desc    Crear nueva categoría
// @access  Private (Admin only)
router.post('/', authenticateToken, requireAdmin, validateCreateCategory, async (req, res) => {
  try {
    const { name, description, color } = req.body;

    // Verificar si la categoría ya existe
    const existingCategory = await prisma.category.findUnique({
      where: { name }
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe una categoría con este nombre'
      });
    }

    // Crear categoría
    const category = await prisma.category.create({
      data: {
        name,
        description,
        color
      }
    });

    res.status(201).json({
      success: true,
      message: 'Categoría creada exitosamente',
      data: { category }
    });

  } catch (error) {
    console.error('Error creando categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   PUT /api/categories/:id
// @desc    Actualizar categoría
// @access  Private (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateId, validateUpdateCategory, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, color, isActive } = req.body;

    // Verificar si la categoría existe
    const existingCategory = await prisma.category.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    // Verificar si el nombre ya existe en otra categoría
    if (name && name !== existingCategory.name) {
      const duplicateCategory = await prisma.category.findUnique({
        where: { name }
      });

      if (duplicateCategory) {
        return res.status(400).json({
          success: false,
          message: 'Ya existe una categoría con este nombre'
        });
      }
    }

    // Actualizar categoría
    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(color !== undefined && { color }),
        ...(isActive !== undefined && { isActive })
      }
    });

    res.json({
      success: true,
      message: 'Categoría actualizada exitosamente',
      data: { category }
    });

  } catch (error) {
    console.error('Error actualizando categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Eliminar categoría
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si la categoría existe
    const existingCategory = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            posts: true
          }
        }
      }
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    // Verificar si la categoría tiene posts asociados
    if (existingCategory._count.posts > 0) {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar la categoría porque tiene posts asociados'
      });
    }

    // Eliminar categoría
    await prisma.category.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Categoría eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error eliminando categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   PUT /api/categories/:id/toggle-status
// @desc    Activar/desactivar categoría
// @access  Private (Admin only)
router.put('/:id/toggle-status', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si la categoría existe
    const existingCategory = await prisma.category.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    // Cambiar estado de la categoría
    const category = await prisma.category.update({
      where: { id },
      data: { isActive: !existingCategory.isActive }
    });

    res.json({
      success: true,
      message: `Categoría ${category.isActive ? 'activada' : 'desactivada'} exitosamente`,
      data: { category }
    });

  } catch (error) {
    console.error('Error cambiando estado de la categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// @route   GET /api/categories/:id/posts
// @desc    Obtener posts de una categoría
// @access  Public
router.get('/:id/posts', validateId, validatePagination, async (req, res) => {
  try {
    const { id } = req.params;
    const { page, limit, skip, take } = getPaginationParams(req.query.page, req.query.limit);
    const { status = 'PUBLISHED' } = req.query;

    // Verificar si la categoría existe
    const category = await prisma.category.findUnique({
      where: { id }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada'
      });
    }

    // Construir filtros
    const where = {
      categoryId: id,
      status: status
    };

    // Obtener posts
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              username: true
            }
          },
          category: {
            select: {
              id: true,
              name: true,
              color: true
            }
          }
        },
        orderBy: [
          { isPinned: 'desc' },
          { publishedAt: 'desc' }
        ],
        skip,
        take
      }),
      prisma.post.count({ where })
    ]);

    const pagination = getPaginationMeta(total, page, limit);

    res.json({
      success: true,
      data: {
        category: {
          id: category.id,
          name: category.name,
          description: category.description,
          color: category.color
        },
        posts,
        pagination
      }
    });

  } catch (error) {
    console.error('Error obteniendo posts de la categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
