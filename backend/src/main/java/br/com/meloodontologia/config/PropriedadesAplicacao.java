package br.com.meloodontologia.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.ArrayList;
import java.util.List;

@ConfigurationProperties(prefix = "app")
public class PropriedadesAplicacao {

    private final Cors cors = new Cors();
    private final Seguranca seguranca = new Seguranca();

    public Cors getCors() {
        return cors;
    }

    public Seguranca getSeguranca() {
        return seguranca;
    }

    public static class Cors {
        private List<String> origensPermitidas = new ArrayList<>();

        public List<String> getOrigensPermitidas() {
            return origensPermitidas;
        }

        public void setOrigensPermitidas(List<String> origensPermitidas) {
            this.origensPermitidas = origensPermitidas;
        }
    }

    public static class Seguranca {
        private boolean cookieSeguro = false;
        private String nomeCookie = "melo_sessao";
        private long expiracaoSessaoMinutos = 480;

        public boolean isCookieSeguro() {
            return cookieSeguro;
        }

        public void setCookieSeguro(boolean cookieSeguro) {
            this.cookieSeguro = cookieSeguro;
        }

        public String getNomeCookie() {
            return nomeCookie;
        }

        public void setNomeCookie(String nomeCookie) {
            this.nomeCookie = nomeCookie;
        }

        public long getExpiracaoSessaoMinutos() {
            return expiracaoSessaoMinutos;
        }

        public void setExpiracaoSessaoMinutos(long expiracaoSessaoMinutos) {
            this.expiracaoSessaoMinutos = expiracaoSessaoMinutos;
        }
    }
}
