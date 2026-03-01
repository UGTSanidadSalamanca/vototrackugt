import { NextRequest, NextResponse } from "next/server";
import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, BorderStyle, Table, TableRow, TableCell, WidthType, ShadingType, Header, Footer, PageNumber } from 'docx';
import * as fs from 'fs';

// Tipo para los datos del formulario
interface ReclamacionForm {
  nombre: string;
  apellidos: string;
  dni: string;
  cargo: string;
  sindicato: string;
  representaEntidad: boolean;
  nombreEntidad: string;
  cifEntidad: string;
  domicilioEntidad: string;
  numeroMesa: string;
  unidadElectoral: string;
  centroTrabajo: string;
  provincia: string;
  tipoIncidencia: string;
  descripcion: string;
  fechaIncidencia: string;
  horaIncidencia: string;
  reclamacionPrevia: boolean;
  fechaReclamacionPrevia: string;
  resolucionReclamacionPrevia: string;
  motivos: string[];
  testigos: string;
  documentosAdjuntos: string;
  nombreContraparte: string;
  cifContraparte: string;
  domicilioContraparte: string;
}

// Mapeo de tipos de incidencia
const tiposIncidencia: Record<string, string> = {
  'empresa_impide_votar': 'La empresa impide votar a un elector',
  'faltan_papeletas': 'Faltan papeletas de UGT',
  'problema_interventor': 'Problema con interventor (impedido de ejercer funciones)',
  'irregularidad_escrutinio': 'Irregularidad en el escrutinio',
  'voto_correo': 'Problema con voto por correo',
  'constitucion_mesa': 'Problema en constitución de mesa',
  'acceso_local': 'Denegación de acceso al local',
  'censo': 'Irregularidades en el censo electoral',
  'candidatura': 'Problemas con la proclamación de candidaturas',
  'publicidad': 'Falta de publicidad del proceso',
  'coacciones': 'Coacciones o presiones a electores',
  'otro': 'Otro tipo de incidencia',
};

const motivosTexto: Record<string, string> = {
  'vicios': 'Existencia de vicios graves que afectan a las garantías del proceso electoral y alteran su resultado',
  'capacidad': 'Falta de capacidad o legitimidad de los candidatos elegidos',
  'discordancia': 'Discordancia entre el acta y el desarrollo del proceso electoral',
  'correlacion': 'Falta de correlación entre el número de trabajadores que figuran en el acta de elecciones y el número de representantes elegidos',
};

export async function POST(request: NextRequest) {
  try {
    const data: ReclamacionForm = await request.json();
    
    const fechaActual = new Date().toLocaleDateString('es-ES', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    // Construir nombre completo
    const nombreCompleto = `${data.nombre} ${data.apellidos}`.trim();
    
    // Construir la representación
    let representacionTexto = `en nombre propio`;
    if (data.representaEntidad && data.nombreEntidad) {
      representacionTexto = `en nombre y representación de ${data.nombreEntidad}`;
      if (data.cifEntidad) {
        representacionTexto += ` con CIF ${data.cifEntidad}`;
      }
      if (data.domicilioEntidad) {
        representacionTexto += ` y domicilio en ${data.domicilioEntidad}`;
      }
    }

    // Construir los párrafos del documento
    const children: Paragraph[] = [];

    // Encabezado
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
        children: [
          new TextRun({
            text: "A LA OFICINA PÚBLICA DE ELECCIONES SINDICALES",
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Datos del reclamante
    children.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: `D./Dña. ${nombreCompleto}`,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    children.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: `con NIF ${data.dni}`,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    if (data.cargo) {
      children.push(
        new Paragraph({
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: `con cargo de ${data.cargo === 'interventor' ? 'Interventor' : data.cargo === 'apoderado' ? 'Apoderado' : data.cargo}${data.sindicato ? ` de ${data.sindicato}` : ''}`,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    children.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: representacionTexto,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    children.push(
      new Paragraph({
        spacing: { after: 400 },
        children: [
          new TextRun({
            text: "ante esa Oficina Pública comparece y",
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // MANIFIESTA
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 200 },
        children: [
          new TextRun({
            text: "MANIFIESTA",
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Cuerpo del manifiesto
    let cuerpoLegal = `Que por medio del presente escrito, al amparo de lo establecido en el artículo 76 del Estatuto de los Trabajadores y de los artículos 36 y siguientes del Real Decreto 1844/94 de 9 de septiembre`;
    
    if (data.reclamacionPrevia) {
      cuerpoLegal += `, y habiendo presentado reclamación previa ante la Mesa Electoral`;
      if (data.fechaReclamacionPrevia) {
        cuerpoLegal += ` con fecha ${new Date(data.fechaReclamacionPrevia).toLocaleDateString('es-ES')}`;
      }
      if (data.resolucionReclamacionPrevia) {
        if (data.resolucionReclamacionPrevia === 'desestimada') {
          cuerpoLegal += `, la cual fue desestimada`;
        } else if (data.resolucionReclamacionPrevia === 'sin_resolucion') {
          cuerpoLegal += `, la cual no ha sido resuelta`;
        } else {
          cuerpoLegal += `, la cual fue estimada`;
        }
      }
    }
    
    cuerpoLegal += `, interpone SOLICITUD DE ARBITRAJE POR RECLAMACIÓN EN MATERIA ELECTORAL`;

    children.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: cuerpoLegal,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Datos de la mesa
    if (data.numeroMesa || data.unidadElectoral || data.centroTrabajo) {
      children.push(
        new Paragraph({
          spacing: { before: 200, after: 200 },
          children: [
            new TextRun({
              text: "DATOS DE LA MESA ELECTORAL:",
              bold: true,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );

      if (data.unidadElectoral) {
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: `Unidad Electoral: ${data.unidadElectoral}`,
                size: 24,
                font: "Times New Roman",
              }),
            ],
          })
        );
      }

      if (data.centroTrabajo) {
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: `Centro de Trabajo: ${data.centroTrabajo}`,
                size: 24,
                font: "Times New Roman",
              }),
            ],
          })
        );
      }

      if (data.numeroMesa) {
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: `Mesa: ${data.numeroMesa}`,
                size: 24,
                font: "Times New Roman",
              }),
            ],
          })
        );
      }

      if (data.provincia) {
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({
                text: `Provincia: ${data.provincia}`,
                size: 24,
                font: "Times New Roman",
              }),
            ],
          })
        );
      }
    }

    // Contraparte
    if (data.nombreContraparte) {
      children.push(
        new Paragraph({
          spacing: { before: 200, after: 200 },
          children: [
            new TextRun({
              text: "CONTRAPARTE:",
              bold: true,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );

      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: `${data.nombreContraparte}${data.cifContraparte ? ` con CIF/NIF ${data.cifContraparte}` : ''}${data.domicilioContraparte ? `, domicilio en ${data.domicilioContraparte}` : ''}`,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    // HECHOS
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 300, after: 200 },
        children: [
          new TextRun({
            text: "HECHOS",
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Tipo de incidencia
    if (data.tipoIncidencia) {
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: `Tipo de incidencia: ${tiposIncidencia[data.tipoIncidencia] || data.tipoIncidencia}`,
              bold: true,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    // Fecha y hora
    if (data.fechaIncidencia || data.horaIncidencia) {
      let fechaHoraTexto = '';
      if (data.fechaIncidencia && data.horaIncidencia) {
        fechaHoraTexto = `Fecha y hora de los hechos: ${new Date(data.fechaIncidencia).toLocaleDateString('es-ES')} a las ${data.horaIncidencia}`;
      } else if (data.fechaIncidencia) {
        fechaHoraTexto = `Fecha de los hechos: ${new Date(data.fechaIncidencia).toLocaleDateString('es-ES')}`;
      } else {
        fechaHoraTexto = `Hora aproximada: ${data.horaIncidencia}`;
      }
      
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({
              text: fechaHoraTexto,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    // Descripción
    children.push(
      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [
          new TextRun({
            text: "Descripción de los hechos:",
            bold: true,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    children.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: data.descripcion,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Testigos
    if (data.testigos) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 100 },
          children: [
            new TextRun({
              text: `Testigos: ${data.testigos}`,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    // Documentos adjuntos
    if (data.documentosAdjuntos) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 100 },
          children: [
            new TextRun({
              text: `Documentos que se adjuntan: ${data.documentosAdjuntos}`,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    // MOTIVOS
    if (data.motivos && data.motivos.length > 0) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 300, after: 200 },
          children: [
            new TextRun({
              text: "MOTIVOS",
              bold: true,
              size: 28,
              font: "Times New Roman",
            }),
          ],
        })
      );

      data.motivos.forEach((motivoId) => {
        if (motivosTexto[motivoId]) {
          children.push(
            new Paragraph({
              spacing: { after: 100 },
              indent: { left: 360 },
              children: [
                new TextRun({
                  text: `• ${motivosTexto[motivoId]}`,
                  size: 24,
                  font: "Times New Roman",
                }),
              ],
            })
          );
        }
      });
    }

    // FUNDAMENTOS DE DERECHO
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 300, after: 200 },
        children: [
          new TextRun({
            text: "FUNDAMENTOS DE DERECHO",
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
      })
    );

    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: "La presente reclamación se fundamenta en:",
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    const fundamentos = [
      "Artículo 76 del Estatuto de los Trabajadores (Real Decreto Legislativo 2/2015)",
      "Artículos 36 y siguientes del Real Decreto 1844/1994, de 9 de septiembre",
      "Ley 9/1987, de 12 de junio, de Órganos de Representación",
      "Texto Refundido de la Ley del Estatuto Básico del Empleado Público (RD Legislativo 5/2015)",
    ];

    fundamentos.forEach((fundamento) => {
      children.push(
        new Paragraph({
          spacing: { after: 100 },
          indent: { left: 360 },
          children: [
            new TextRun({
              text: `• ${fundamento}`,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    });

    // SOLICITO
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 300, after: 200 },
        children: [
          new TextRun({
            text: "SOLICITO",
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
      })
    );

    children.push(
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "La admisión a trámite de esta reclamación y la subsiguiente designación de árbitro que emita laudo que declare la nulidad de los actos impugnados y, en su caso, la repetición del proceso electoral afectado, con expresa imposición de costas a la parte contraria.",
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Lugar y fecha
    children.push(
      new Paragraph({
        spacing: { before: 400, after: 400 },
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({
            text: `En ${data.provincia || 'Salamanca'}, a ${fechaActual}`,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    // Firma
    children.push(
      new Paragraph({
        spacing: { before: 600 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: "Fdo.: _________________________",
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    children.push(
      new Paragraph({
        spacing: { before: 100 },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: `${nombreCompleto}`,
            size: 24,
            font: "Times New Roman",
          }),
        ],
      })
    );

    if (data.sindicato) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({
              text: `${data.sindicato}`,
              size: 24,
              font: "Times New Roman",
            }),
          ],
        })
      );
    }

    // Crear el documento
    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Times New Roman",
              size: 24,
            },
          },
        },
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 1440,
                right: 1440,
                bottom: 1440,
                left: 1440,
              },
            },
          },
          headers: {
            default: new Header({
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  children: [
                    new TextRun({
                      text: "UGT Sanidad Salamanca - Reclamación Electoral",
                      size: 18,
                      font: "Times New Roman",
                      color: "666666",
                    }),
                  ],
                }),
              ],
            }),
          },
          footers: {
            default: new Footer({
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "Página ",
                      size: 18,
                      font: "Times New Roman",
                    }),
                    new TextRun({
                      children: [PageNumber.CURRENT],
                      size: 18,
                    }),
                    new TextRun({
                      text: " de ",
                      size: 18,
                      font: "Times New Roman",
                    }),
                    new TextRun({
                      children: [PageNumber.TOTAL_PAGES],
                      size: 18,
                    }),
                  ],
                }),
              ],
            }),
          },
          children: children,
        },
      ],
    });

    // Generar el buffer
    const buffer = await Packer.toBuffer(doc);

    // Devolver el archivo
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="reclamacion-electoral-${data.apellidos.replace(/\s/g, '-')}.docx"`,
      },
    });

  } catch (error: unknown) {
    console.error('Error generando documento Word:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return NextResponse.json(
      { error: `Error al generar el documento: ${errorMessage}` },
      { status: 500 }
    );
  }
}
