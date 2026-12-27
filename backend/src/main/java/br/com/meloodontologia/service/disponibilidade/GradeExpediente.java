package br.com.meloodontologia.service.disponibilidade;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Regras de expediente da clínica (fuso America/Maceio):
 * Seg–Sex 08:00–18:00 com pausa 12:00–14:00; Sáb 08:00–12:00; Domingo fechado.
 * Horários a cada 30 minutos; o procedimento só começa se terminar até o fechamento da sessão.
 */
public final class GradeExpediente {

    public static final LocalTime ABERTURA_MANHA = LocalTime.of(8, 0);
    public static final LocalTime FECHAMENTO_MANHA = LocalTime.of(12, 0);
    public static final LocalTime ABERTURA_TARDE = LocalTime.of(14, 0);
    public static final LocalTime FECHAMENTO_TARDE = LocalTime.of(18, 0);
    public static final int PASSO_MINUTOS = 30;

    public static final String MANHA = "MANHA";
    public static final String TARDE = "TARDE";

    private GradeExpediente() {
    }

    public record Sessao(String periodo, LocalTime abertura, LocalTime fechamento) {
    }

    public static boolean estaFechado(LocalDate data) {
        return sessoesDoDia(data).isEmpty();
    }

    public static List<Sessao> sessoesDoDia(LocalDate data) {
        DayOfWeek dia = data.getDayOfWeek();
        if (dia == DayOfWeek.SUNDAY) {
            return List.of();
        }
        if (dia == DayOfWeek.SATURDAY) {
            return List.of(new Sessao(MANHA, ABERTURA_MANHA, FECHAMENTO_MANHA));
        }
        return List.of(
            new Sessao(MANHA, ABERTURA_MANHA, FECHAMENTO_MANHA),
            new Sessao(TARDE, ABERTURA_TARDE, FECHAMENTO_TARDE)
        );
    }

    public static List<LocalTime> horariosDaSessao(Sessao sessao, int duracaoMinutos) {
        List<LocalTime> horarios = new ArrayList<>();
        for (LocalTime atual = sessao.abertura(); !atual.isAfter(sessao.fechamento());
             atual = atual.plusMinutes(PASSO_MINUTOS)) {
            if (!atual.plusMinutes(duracaoMinutos).isAfter(sessao.fechamento())) {
                horarios.add(atual);
            }
        }
        return horarios;
    }

    /** Retorna a sessão (manhã ou tarde) na qual o horário se encontra, ou null se fora do expediente. */
    public static Sessao sessaoDoHorario(LocalDate data, LocalTime inicio) {
        for (Sessao sessao : sessoesDoDia(data)) {
            if (!inicio.isBefore(sessao.abertura()) && inicio.isBefore(sessao.fechamento())) {
                return sessao;
            }
        }
        return null;
    }

    public static boolean cabeNaSessao(LocalDate data, LocalTime inicio, int duracaoMinutos) {
        Sessao sessao = sessaoDoHorario(data, inicio);
        return sessao != null && !inicio.plusMinutes(duracaoMinutos).isAfter(sessao.fechamento());
    }
}
