package br.com.meloodontologia.service.disponibilidade;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class GradeExpedienteTest {

    // 2026-06-01 é segunda-feira; 2026-06-06 sábado; 2026-06-07 domingo.
    private static final LocalDate SEGUNDA = LocalDate.of(2026, 6, 1);
    private static final LocalDate SABADO = LocalDate.of(2026, 6, 6);
    private static final LocalDate DOMINGO = LocalDate.of(2026, 6, 7);

    @Test
    void segundaAQuintaTemManhaETardeComPassoDeTrintaMinutos() {
        List<GradeExpediente.Sessao> sessoes = GradeExpediente.sessoesDoDia(SEGUNDA);
        assertEquals(2, sessoes.size());
        assertEquals(GradeExpediente.MANHA, sessoes.get(0).periodo());
        assertEquals(GradeExpediente.TARDE, sessoes.get(1).periodo());

        List<LocalTime> horarios = GradeExpediente.horariosDaSessao(sessoes.get(0), 30);
        assertEquals(8, horarios.size());
        assertEquals(LocalTime.of(8, 0), horarios.get(0));
        assertEquals(LocalTime.of(11, 30), horarios.get(horarios.size() - 1));
    }

    @Test
    void sabadoTemApenasManhaEDomingoFicaFechado() {
        assertEquals(1, GradeExpediente.sessoesDoDia(SABADO).size());
        assertEquals(GradeExpediente.MANHA, GradeExpediente.sessoesDoDia(SABADO).get(0).periodo());
        assertTrue(GradeExpediente.estaFechado(DOMINGO));
        assertFalse(GradeExpediente.cabeNaSessao(DOMINGO, LocalTime.of(9, 0), 30));
    }

    @Test
    void procedimentoSoComecaSeTerminarAteFechamentoDaSessao() {
        // 45 min: 11:30 termina 12:15 (fora da manhã) e 17:30 termina 18:15 (fora da tarde).
        assertFalse(GradeExpediente.cabeNaSessao(SEGUNDA, LocalTime.of(11, 30), 45));
        assertFalse(GradeExpediente.cabeNaSessao(SEGUNDA, LocalTime.of(17, 30), 45));
        assertTrue(GradeExpediente.cabeNaSessao(SEGUNDA, LocalTime.of(11, 15), 45));
        assertTrue(GradeExpediente.cabeNaSessao(SEGUNDA, LocalTime.of(17, 15), 45));
        assertFalse(GradeExpediente.cabeNaSessao(SEGUNDA, LocalTime.of(12, 30), 30));
    }
}
