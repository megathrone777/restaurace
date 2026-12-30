"use client";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useFormik } from "formik";
import moment from "moment";
import { number, object, string } from "yup";

import { Button, Container, Input, Spinner } from "~/theme/components";
import type { TProps as TIconProps } from "~/theme/components/Icon/Icon.types";
import { Phone } from "./Phone";
import { formFields } from "./Form.data";
import type { TFormField } from "./Form.types";
import {
  StyledWrapper,
  StyledForm,
  StyledLayout,
  StyledTitle,
  StyledHint,
} from "./Form.styled";

const phonePattern =
  /\(?\+[0-9]{1,3}\)? ?-?[0-9]{1,3} ?-?[0-9]{3,5} ?-?[0-9]{4}( ?-?[0-9]{3})?/;

interface IProps {
  enabled: boolean;
}

const Form: React.FC<IProps> = ({ enabled: enabledProp }) => {
  const t = useTranslations();
  const [enabled, setEnabled] = useState(enabledProp);
  const [success, toggleSuccess] = useState<boolean>(false);
  const validationSchema = object().shape({
    date: string().required(t("reservation.form.errors.date")),
    email: string()
      .email(t("reservation.form.errors.email"))
      .required(t("reservation.form.errors.email")),
    guests: number()
      .min(1, t("reservation.form.errors.guests"))
      .required(t("reservation.form.errors.guests")),
    name: string().required(t("reservation.form.errors.name")),
    phone: string()
      .matches(phonePattern, t("reservation.form.errors.phone"))
      .required(t("reservation.form.errors.phone")),
    time: string().test(
      t("reservation.form.errors.time"),
      `${t("reservation.form.errors.timeMin")} - 16:00`,
      (value): boolean => {
        return moment("16:00", "HH:mm").isSameOrBefore(moment(value, "HH:mm"));
      }
    ),
  });
  const {
    errors,
    handleBlur,
    handleChange,
    handleSubmit,
    isSubmitting,
    setFieldValue,
    touched,
  } = useFormik({
    initialValues: {
      date: "",
      email: "",
      guests: "",
      name: "",
      phone: "",
      time: "",
    },

    onSubmit: async (values) => {
      const response = await fetch("/api/reservation", {
        body: JSON.stringify(values),
        method: "POST",
      });
      const data = (await response.json()) as {
        error?: string;
        success: boolean;
      };

      if (data.error === "reservations_disabled") {
        setEnabled(false);
        toggleSuccess(false);

        return;
      }

      if (response.ok && data && data.success) {
        toggleSuccess(true);

        return;
      }

      toggleSuccess(false);
    },

    validationSchema,
    validateOnBlur: true,
  });

  const handlePhoneChange = (value: string): void => {
    setFieldValue("phone", value);
  };

  return (
    <StyledWrapper>
      <Container>
        {!enabled ? (
          <React.Fragment>
            <StyledTitle>{t("reservation.form.disabledTitle")}</StyledTitle>
            <StyledHint>{t("reservation.form.disabledText")}</StyledHint>
          </React.Fragment>
        ) : success ? (
          <React.Fragment>
            <StyledTitle>{t("reservation.form.success")}</StyledTitle>
            <StyledHint>{t("reservation.form.successText")}</StyledHint>
          </React.Fragment>
        ) : (
          <React.Fragment>
            {formFields && !!formFields.length && (
              <StyledForm
                action="#"
                method="POST"
                onSubmit={handleSubmit}
                autoComplete="off"
              >
                <StyledTitle>{t("reservation.form.title")}</StyledTitle>
                <StyledHint>{t("reservation.form.text")}</StyledHint>

                {formFields && !!formFields.length && (
                  <StyledLayout>
                    {formFields.map(
                      ({
                        id,
                        label,
                        name,
                        type,
                      }: TFormField): React.ReactElement => {
                        if (type === "tel") {
                          return (
                            <Phone
                              {...{ id, name }}
                              error={
                                errors[id] && touched[id] ? errors[id] : null
                              }
                              key={`${id}-reservation-form-item`}
                              onBlur={handleBlur}
                              onChange={handlePhoneChange}
                            />
                          );
                        }

                        return (
                          <Input
                            {...{ id, name, type }}
                            error={
                              errors[id] && touched[id] ? errors[id] : null
                            }
                            iconID={name as TIconProps["id"]}
                            key={`${id}-reservation-form-item`}
                            onBlur={handleBlur}
                            onChange={handleChange}
                            placeholder={t(`reservation.form.fields.${label}`)}
                          />
                        );
                      }
                    )}
                  </StyledLayout>
                )}

                <Button type="submit">{t("reservation.form.submit")}</Button>
              </StyledForm>
            )}

            {isSubmitting && <Spinner />}
          </React.Fragment>
        )}
      </Container>
    </StyledWrapper>
  );
};

export { Form };
