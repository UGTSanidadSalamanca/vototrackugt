import { NextRequest, NextResponse } from "next/server";
import ZAI from 'z-ai-web-dev-sdk';

const RECLAMACION_PROMPT = `Eres un abogado experto en derecho electoral sindical de UGT España. Tu tarea es redactar escritos de reclamación formales y jurídicos para incidencias durante elecciones sindicales en el sector sanitario.

NORMATIVA BASE:
- TREBEP (RD Legislativo 5/2015)
- Ley 9/1987, artículos 7.3, 13.2-5, 16-21, 25-29
- Reglamento de Elecciones AGE (RD 1846/1994)
- Artículo 12 RD Ley 20/2012 (unidades electorales en salud)

ESTRUCTURA DEL ESCRITO:
1. ENCABEZADO: Datos de la mesa y unidad electoral
2. EXPOSITIVO: Descripción detallada de los hechos
3. FUNDAMENTOS DE DERECHO: Base legal de la reclamación
4. SUPLICO: Petición concreta
5. PLAZO: Recordatorio del plazo legal (en el acto o día laboral siguiente)
6. SOLICITUD: Que se una al acta de la sesión y se mencione en incidencias

TONO: Formal, combativo pero institucional, defendiendo los intereses de UGT con seguridad jurídica.

Genera el documento en texto plano, listo para ser copiado e impreso.`;

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const { tipoIncidencia, descripcion, numeroMesa, unidadElectoral, centroTrabajo } = data;

    if (!tipoIncidencia || !descripcion) {
      return NextResponse.json(
        { error: "Faltan datos obligatorios: tipo de incidencia y descripción" },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const prompt = `Genera un escrito de reclamación formal para las elecciones sindicales con los siguientes datos:

TIPO DE INCIDENCIA: ${tipoIncidencia}
DESCRIPCIÓN DE LOS HECHOS: ${descripcion}
${numeroMesa ? `NÚMERO DE MESA: ${numeroMesa}` : ''}
${unidadElectoral ? `UNIDAD ELECTORAL: ${unidadElectoral}` : ''}
${centroTrabajo ? `CENTRO DE TRABAJO: ${centroTrabajo}` : ''}

El escrito debe:
1. Tener un formato profesional y jurídico
2. Citar la normativa aplicable
3. Incluir la petición de que se una al acta de la sesión
4. Recordar el plazo de presentación (en el acto o día laboral siguiente)
5. Estar redactado desde la perspectiva de UGT defendiendo sus derechos

Fecha actual: ${new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}`;

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: RECLAMACION_PROMPT
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2500,
    });

    const reclamacionText = completion.choices[0]?.message?.content || "No se pudo generar la reclamación.";

    return NextResponse.json({ 
      success: true, 
      reclamacion: reclamacionText 
    });

  } catch (error: unknown) {
    console.error("Error al generar reclamación:", error);
    const errorMessage = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json(
      { error: `Error al generar la reclamación: ${errorMessage}` },
      { status: 500 }
    );
  }
}
