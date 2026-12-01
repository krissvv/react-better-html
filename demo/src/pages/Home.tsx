import { memo, useEffect, useRef } from "react";

import {
   Div,
   Text,
   Loader,
   Icon,
   Image,
   Button,
   Divider,
   Modal,
   ModalRef,
   useTheme,
   Chip,
   InputField,
   Dropdown,
   ToggleInput,
   Form,
   useForm,
   PageHeader,
   FormRow,
   getFormErrorObject,
   ColorThemeSwitch,
   loaderControls,
   useLoader,
   Table,
   Tabs,
   Foldable,
   Tooltip,
   useAlertControls,
   useBooleanState,
   filterHover,
   SideMenu,
   Pagination,
   TableListFilterListItem,
   generateApi,
   generateEventEmitter,
   generateI18n,
   Tab,
} from "../../../src";

const data: {
   id: number;
   name: string;
   age: number;
   email: string;
   image: string;
   date: string;
   color: string;
   data?: {
      name: string;
   };
}[] = [
   {
      id: 1,
      name: "Kris",
      age: 25,
      email: "kris@kris.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      date: "2025-06-19",
      color: "red",
      data: {
         name: "Kris",
      },
   },
   {
      id: 2,
      name: "John",
      age: 30,
      email: "john@john.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      date: "2025-06-20",
      color: "red",
   },
   {
      id: 3,
      name: "Jane",
      age: 22,
      email: "jane@jane.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      date: "2025-06-21",
      color: "green",
   },
   {
      id: 4,
      name: "Bob",
      age: 28,
      email: "bob@bob.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      date: "2025-06-22",
      color: "red",
   },
   {
      id: 5,
      name: "Alice",
      age: 27,
      email: "alice@alice.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      date: "2025-06-23",
      color: "green",
   },
   {
      id: 6,
      name: "awd",
      age: 27,
      email: "awd@awd.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      date: "2025-06-24T14:04:59.180489",
      color: "blue",
   },
];

const data2 = [
   {
      id: 1,
      name: "Kris",
      age: 25,
      email: "kris@kris.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      checked: true,
   },
   {
      id: 2,
      name: "John",
      age: 30,
      email: "john@john.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      checked: true,
   },
   {
      id: 3,
      name: "Jane",
      age: 22,
      email: "jane@jane.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      checked: true,
   },
   {
      id: 4,
      name: "Bob",
      age: 28,
      email: "bob@bob.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      checked: true,
   },
   {
      id: 5,
      name: "Alice",
      age: 27,
      email: "alice@alice.com",
      image: "https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg",
      checked: true,
   },
];

const testTabs: Tab[] = [
   {
      id: "1",
      label: "Tab 1",
   },
   {
      id: "2",
      label: "Tab 2",
   },
   {
      id: "3",
      label: "Tab 3",
   },
];

const api = generateApi<{
   getAllTodos: {
      body: {};
      response: {
         userId: number;
         id: number;
         title: string;
         completed: boolean;
      }[];
   };
   getTodoById: {
      body: {};
      response: {
         userId: number;
         id: number;
         title: string;
         completed: boolean;
      };
      path: [id: number];
   };
}>(
   {
      baseUrl: "https://jsonplaceholder.typicode.com",
   },
   {
      getAllTodos: {
         method: "GET",
         path: "/todos",
      },
      getTodoById: {
         method: "GET",
         path: "/todos",
      },
   },
);

const eventEmitter = generateEventEmitter<{
   testEvent: {
      message: string;
   };
}>();

eventEmitter.emit("testEvent", {
   message: "Hello",
});

const i18n = generateI18n({
   defaultLanguage: "en",
   languages: {
      en: {
         name: "English",
         code: "en",
         flagCode: "gb",
         words: {
            templates: {
               termsAndConditions: "Terms & Conditions",
            },
            common: {
               hello: "Hello",
            },
            withTemplateText: "Read the {termsAndConditions}",
            withTemplateEggs: "There are {amount} eggs",
            sideMenu: {
               sideMenu: "SideMenu",
               pageHeader: "PageHeader",
               text: "Text",
            },
         },
      },
      bg: {
         name: "Български",
         code: "bg",
         flagCode: "bg",
         words: {
            templates: {
               termsAndConditions: "Условията за ползване",
            },
            common: {
               hello: "Здравей",
            },
            withTemplateText: "Прочетете {termsAndConditions}",
            withTemplateEggs: "Има {amount} яйца",
            sideMenu: {
               sideMenu: "СтраничноМеню",
               pageHeader: "ДържачНаСтраница",
               text: "Текст",
            },
         },
      },
   },
});

function Home() {
   const theme = useTheme();
   const alertControls = useAlertControls();
   const { t, language, setLanguage } = i18n.useI18n();

   const testLoaderIsLoading = useLoader("testLoader");

   const modalRef = useRef<ModalRef>(null);
   const modalWithTitleRef = useRef<ModalRef>(null);
   const modalWithFoldableRef = useRef<ModalRef>(null);
   const modalWithoutCloseRef = useRef<ModalRef>(null);
   const modalWithOutsideElementRef = useRef<ModalRef>(null);
   const modalDarkRef = useRef<ModalRef>(null);
   const confirmationModalRef = useRef<ModalRef>(null);
   const destructiveModalRef = useRef<ModalRef>(null);
   const modalWithTooltipRef = useRef<ModalRef>(null);

   const [withHiddenTab, setWithHiddenTab] = useBooleanState();
   const [bigHeight, setBigHeight] = useBooleanState();

   const [isTabsVertical, setIsTabsVertical] = useBooleanState();

   const form = useForm({
      defaultValues: {
         name: "",
         number: undefined as number | undefined,
         numbers: undefined as number[] | undefined,
         email: "",
         phone: "",
         option: undefined as 1 | 2 | 3 | undefined,
         withSurprise: false as boolean,
         fruit: "banana" as "banana" | "apple" | "orange",
         date: "2024-01-01",
         canDelete: false as boolean,
      },
      requiredFields: ["name", "email"],
      validate: (values) => {
         const errors = getFormErrorObject(values);

         return errors;
      },
      onSubmit: (values) => {
         console.log(values);
      },
   });

   useEffect(() => {
      api("getAllTodos").then((_) => {
         // console.log(_);
      });

      api("getTodoById", {
         path: [1],
      }).then((_) => {
         // console.log(_);
      });
   }, []);

   return (
      <>
         <Tabs
            tabs={[
               {
                  id: "testHiddenTab",
                  hidden: !withHiddenTab,
                  label: "Test Hidden Tab",
               },
               {
                  id: "sideMenu",
                  label: t((l) => l.sideMenu.sideMenu),
               },
               {
                  id: "pageHeader",
                  label: t((l) => l.sideMenu.pageHeader),
               },
               {
                  id: "text",
                  label: t((l) => l.sideMenu.text),
                  icon: "magnifyingGlass",
               },
               {
                  id: "div",
                  label: "Div",
                  icon: "filter",
                  iconPosition: "right",
               },
               {
                  id: "loader",
                  label: "Loader",
               },
               {
                  id: "alert",
                  label: "Alert",
               },
               {
                  id: "i18n",
                  label: "i18n",
               },
               {
                  id: "icon-image",
                  label: "Icon & Image",
               },
               {
                  id: "divider",
                  label: "Divider",
               },
               {
                  id: "pagination",
                  label: "Pagination",
               },
               {
                  id: "chip",
                  label: "Chip",
               },
               {
                  id: "tabs",
                  label: "Tabs",
               },
               {
                  id: "inputField",
                  label: "InputField",
               },
               {
                  id: "dropdown",
                  label: "Dropdown",
               },
               {
                  id: "toggleInput",
                  label: "ToggleInput",
               },
               {
                  id: "form",
                  label: "Form",
               },
               {
                  id: "button",
                  label: "Button",
               },
               {
                  id: "modal",
                  label: "Modal",
               },
               {
                  id: "table",
                  label: "Table",
               },
               {
                  id: "foldable",
                  label: "Foldable",
               },
               {
                  id: "tooltip",
                  label: "Tooltip",
               },
            ]}
            style="borderRadiusTop"
            rightElement={<Button text="Test" />}
            // style="box"
            // accentColor="red"
         >
            <Tabs.content tabId="testHiddenTab">
               <Text>Test Hidden Content</Text>
            </Tabs.content>

            <Tabs.content tabId="sideMenu" tabWithDot>
               <Div.column gap={theme.styles.space}>
                  <SideMenu.burgerButton onClick={(isOpened) => console.log(isOpened)} />
                  <SideMenu.burgerButton position="center" />
                  <SideMenu.burgerButton position="right" />
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="pageHeader">
               <Div.column gap={theme.styles.space}>
                  <PageHeader
                     title="Hello there"
                     description="Lorem, ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur."
                  />

                  <PageHeader
                     title="Hello there"
                     description="Lorem, ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur."
                     textAlign="center"
                  />

                  <PageHeader
                     title="Hello there"
                     description="Lorem, ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur."
                     textAlign="right"
                  />

                  <PageHeader
                     title="Hello there"
                     description="Lorem, ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur."
                     rightElement={<Button text="Hello there" />}
                  />

                  <PageHeader
                     imageUrl="https://cdn.pixabay.com/photo/2015/04/23/22/00/tree-736885_1280.jpg"
                     title="Hello there"
                     description="Lorem, ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur."
                     rightElement={<Button text="Hello there" />}
                  />
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="text">
               <Div.column gap={theme.styles.space}>
                  <Text as="h1">Hello</Text>
                  <Text as="h2">Hello</Text>
                  <Text as="h3">Hello</Text>
                  <Text as="h4">Hello</Text>
                  <Text as="h5">Hello</Text>
                  <Text as="h6">Hello</Text>
                  <Text>Hello</Text>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="div">
               <Div.column gap={theme.styles.space}>
                  <Div.row width="fit-content" gap={theme.styles.gap}>
                     <Text>1</Text>
                     <Text>2</Text>
                     <Text>3</Text>
                     <Text>4</Text>
                  </Div.row>

                  <Div.row width="fit-content" gap={theme.styles.gap} flexReverse>
                     <Text>1</Text>
                     <Text>2</Text>
                     <Text>3</Text>
                     <Text>4</Text>
                  </Div.row>

                  <Div.box>App</Div.box>
                  <Div.box title="Hello there">App</Div.box>
                  <Div.box title="Hello there" description="Some text here to example">
                     App
                  </Div.box>
                  <Div.box
                     title="Hello there"
                     titleAs="h2"
                     description="Some text here to example"
                     headerBackgroundColor="red"
                     titleColor="white"
                     descriptionColor="white"
                  >
                     App
                  </Div.box>

                  <Div.box onClick={() => {}}>App</Div.box>
                  <Div.box isActive>App</Div.box>
                  <Div.box isActive onClick={() => {}}>
                     App
                  </Div.box>

                  <Div
                     width={120}
                     height={120}
                     backgroundColor={theme.colors.backgroundContent}
                     filterHover={filterHover().z1}
                     cursor="pointer"
                  >
                     hover
                  </Div>
                  <Div
                     width={120}
                     height={120}
                     backgroundColor={theme.colors.backgroundContent}
                     filterHover={filterHover().z2}
                     cursor="pointer"
                  >
                     hover
                  </Div>
                  <Div
                     width={120}
                     height={120}
                     backgroundColor={theme.colors.backgroundContent}
                     filterHover={filterHover().z3}
                     cursor="pointer"
                  >
                     hover
                  </Div>

                  <div className="myBoxFromCSS">This is a box styled from CSS and uses CSS variables from theme</div>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="loader">
               <Div.column gap={theme.styles.space}>
                  <Loader />
                  <Loader.box />
                  <Loader.text />

                  <Div.row alignItems="center" gap={theme.styles.gap}>
                     <Button
                        text="Start loading from function"
                        onClick={() => {
                           if (testLoaderIsLoading) loaderControls.stopLoading("testLoader");
                           else loaderControls.startLoading("testLoader");
                        }}
                     />

                     {testLoaderIsLoading && <Loader />}
                  </Div.row>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="alert">
               <Div.column gap={theme.styles.space}>
                  <Div.row gap={theme.styles.gap}>
                     <Button
                        text="Short info alert"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "info",
                              message: "Lorem ipsum",
                           });
                        }}
                     />
                     <Button
                        text="Info alert"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "info",
                              title: "Hello there",
                              message: "Lorem ipsum dolor sit amet consectetur",
                              duration: 1000,
                              onClose: (alert) => {
                                 console.log("Alert closed", alert.id);
                              },
                           });
                        }}
                     />
                     <Button
                        text="Success alert"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "success",
                              title: "Hello there",
                              message: "Lorem ipsum dolor sit amet consectetur adipisicing elit.",
                           });
                        }}
                     />
                     <Button
                        text="Warning alert"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "warning",
                              title: "Hello there",
                              message:
                                 "Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur.",
                           });
                        }}
                     />
                     <Button
                        text="Error alert"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "error",
                              title: "Hello there",
                              message:
                                 "Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur. Commodi ipsa nobis aspernatur.",
                           });
                        }}
                     />
                  </Div.row>

                  <Div.row gap={theme.styles.gap}>
                     <Button
                        text="Short info alert prominent"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "info",
                              message: "Lorem ipsum",
                              display: "prominent",
                           });
                        }}
                     />
                     <Button
                        text="Info alert prominent"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "info",
                              title: "Hello there",
                              message: "Lorem ipsum dolor sit amet consectetur",
                              duration: 1000,
                              display: "prominent",
                              onClose: (alert) => {
                                 console.log("Alert closed", alert.id);
                              },
                           });
                        }}
                     />
                     <Button
                        text="Success alert prominent"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "success",
                              title: "Hello there",
                              message: "Lorem ipsum dolor sit amet consectetur adipisicing elit.",
                              display: "prominent",
                           });
                        }}
                     />
                     <Button
                        text="Warning alert prominent"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "warning",
                              title: "Hello there",
                              message:
                                 "Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur.",
                              display: "prominent",
                           });
                        }}
                     />
                     <Button
                        text="Error alert prominent"
                        onClick={() => {
                           alertControls.createAlert({
                              type: "error",
                              title: "Hello there",
                              message:
                                 "Lorem ipsum dolor sit amet consectetur adipisicing elit. Commodi ipsa nobis aspernatur. Commodi ipsa nobis aspernatur.",
                              display: "prominent",
                           });
                        }}
                     />
                  </Div.row>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="i18n">
               <Div.column gap={theme.styles.space * 3}>
                  <Div.column gap={theme.styles.space}>
                     <Text>{language}</Text>
                     <Text>{t((l) => l.common.hello)}</Text>
                     <Text>{t((l) => (l.common as any)["helloAgain"])}</Text>
                     <Text>
                        {t((l) => l.withTemplateText, {
                           termsAndConditions: (text) => (
                              <Text as="span" fontWeight={800} color={theme.colors.textLink}>
                                 {text}
                              </Text>
                           ),
                        })}
                     </Text>
                     <Text>
                        {t((l) => l.withTemplateEggs, {
                           amount: () => 2,
                        })}
                     </Text>
                  </Div.column>

                  <Div.column gap={theme.styles.space}>
                     <Text>{i18n.language}</Text>
                     <Text>{i18n.t((l) => l.common.hello)}</Text>
                     <Text>{i18n.t((l) => (l.common as any)["helloAgain"])}</Text>
                     <Text>
                        {i18n.t((l) => l.withTemplateText, {
                           termsAndConditions: (text) => (
                              <Text as="span" fontWeight={800} color={theme.colors.textLink}>
                                 {text}
                              </Text>
                           ),
                        })}
                     </Text>
                     <Text>
                        {i18n.t((l) => l.withTemplateEggs, {
                           amount: () => 2,
                        })}
                     </Text>
                  </Div.column>

                  <Div.column gap={theme.styles.space}>
                     <Button text="Set language to EN" value="en" onClickWithValue={setLanguage} />
                     <Button text="Set language to BG" value="bg" onClickWithValue={setLanguage} />
                  </Div.column>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="icon-image">
               <Div.column gap={theme.styles.space}>
                  <Icon name="XMark" />
                  <Icon name="XMark" color="red" size={30} />
                  <Icon name="XMark" color="red" colorHover="purple" size={30} />

                  <Image name="logo" width={300} />

                  <Image.profileImage src="https://upload.wikimedia.org/wikipedia/commons/b/b6/Image_created_with_a_mobile_phone.png" />
                  <Image.profileImage letters="a" />
                  <Image.profileImage letters="Abc" />
                  <Image.profileImage letters="A" size={64} />
                  <Image.profileImage letters="Abc" size={100} />
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="divider">
               <Div.column gap={theme.styles.space}>
                  <Divider.horizontal />

                  <Div height={100}>
                     <Divider.vertical />
                  </Div>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="pagination">
               <Div.column gap={theme.styles.space}>
                  <Pagination />
                  <Pagination itemsLength={80} itemsPerPage={10} />
                  <Pagination itemsLength={800} itemsPerPage={10} />
                  <Pagination pageCount={10} onChangePage={(page) => console.log(page)} />
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="chip">
               <Div.column gap={theme.styles.space}>
                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Chip text="Some text" />
                     <Chip text="Some text" backgroundColor="#ff0000" color={theme.colors.base} />
                     <Chip text="Some text" backgroundColor="#abe435" />
                     <Chip text="Some text" backgroundColor="#395fec" color={theme.colors.base} />
                     <Chip text="Some text" backgroundColor="#f5bc1e" />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Chip text="Some text" onClick={() => {}} />
                     <Chip text="Some text" backgroundColor="#ff0000" color={theme.colors.base} onClick={() => {}} />
                     <Chip text="Some text" backgroundColor="#abe435" onClick={() => {}} />
                     <Chip text="Some text" backgroundColor="#395fec" color={theme.colors.base} onClick={() => {}} />
                     <Chip text="Some text" backgroundColor="#f5bc1e" onClick={() => {}} />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Chip text="Some text" isCircle />
                     <Chip text="Some text" backgroundColor="#ff0000" color={theme.colors.base} isCircle />
                     <Chip text="Some text" backgroundColor="#abe435" isCircle />
                     <Chip text="Some text" backgroundColor="#395fec" color={theme.colors.base} isCircle />
                     <Chip text="Some text" backgroundColor="#f5bc1e" isCircle />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Chip.colored text="Some text" />
                     <Chip.colored text="Some text" color="#ff0000" />
                     <Chip.colored text="Some text" color="#abe435" />
                     <Chip.colored text="Some text" color="#395fec" />
                     <Chip.colored text="Some text" color="#f5bc1e" />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Chip.colored text="Some text" isCircle />
                     <Chip.colored text="Some text" color="#ff0000" isCircle />
                     <Chip.colored text="Some text" color="#abe435" isCircle />
                     <Chip.colored text="Some text" color="#395fec" isCircle />
                     <Chip.colored text="Some text" color="#f5bc1e" isCircle />
                  </Div.row>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="tabs">
               <Div.column gap={theme.styles.space}>
                  <Button text="Toggle" onClick={setIsTabsVertical.toggle} />

                  <Tabs tabs={testTabs} name="test" direction={isTabsVertical ? "vertical" : undefined} />

                  <Tabs tabs={testTabs} name="test" style="box" direction={isTabsVertical ? "vertical" : undefined} />

                  <Tabs
                     tabs={testTabs}
                     name="test"
                     style="borderRadiusTop"
                     direction={isTabsVertical ? "vertical" : undefined}
                  />

                  <Tabs
                     tabs={testTabs}
                     name="test"
                     style="bubble"
                     direction={isTabsVertical ? "vertical" : undefined}
                  />

                  <Div.box width="fit-content" borderRadius={999} padding={theme.styles.gap / 2}>
                     <Tabs tabs={testTabs} name="test" style="bubble" borderRadius={999} />
                  </Div.box>

                  <Div.box padding={theme.styles.gap / 2}>
                     <Tabs
                        tabs={[
                           { id: "overview", label: "Overview", icon: "infoI" },
                           { id: "search", label: "Search", icon: "magnifyingGlass" },
                           { id: "filters", label: "Filters", icon: "filter" },
                           { id: "fixed", label: "Fixed 120px", width: 120 },
                        ]}
                        name="fullWidthTabs"
                        tabWidth="100%"
                        style="bubble"
                     />
                  </Div.box>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="inputField">
               <Div.column gap={theme.styles.space}>
                  <InputField placeholder="Placeholder" />
                  <InputField placeholder="Placeholder" disabled />
                  <InputField label="Label" leftIcon="uploadCloud" placeholder="Placeholder" />
                  <InputField label="Label" rightIcon="uploadCloud" required placeholder="Placeholder" />
                  <InputField
                     label="Label"
                     rightIcon="uploadCloud"
                     onClickRightIcon={() => {}}
                     required
                     errorText="This is an error"
                     placeholder="Placeholder"
                     width={300}
                     marginBottom={20}
                  />
                  <InputField label="Label" required infoText="Here is a helper message" placeholder="Placeholder" />
                  <InputField label="With prefix" placeholder="Placeholder" prefix={<>Hello</>} />
                  <InputField label="With suffix" placeholder="Placeholder" suffix={<>Hello</>} />
                  <InputField type="number" label="Number input" />
                  <InputField.email />
                  <InputField.password />
                  <InputField.search />
                  <InputField.search label="With Debounce" withDebounce />
                  <InputField.phoneNumber />
                  <InputField.phoneNumber label="Phone number" />
                  <InputField.date label="Date" leftIcon="XMark" />
                  <InputField.date label="Date Right" dropdownPosition="right" />
                  <InputField.date label="Date Small" width={200} />
                  <InputField.dateTime label="Date & Time" />
                  <InputField.dateTime
                     label="Date & Time with small hours"
                     hoursToRender={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]}
                  />
                  <InputField.time label="Time" />
                  <InputField.time label="Time with small minutes" minutesToRender={[0, 15, 30, 45]} />
                  <InputField.time label="Time with minTime" minTime="4:30" />
                  <InputField.color label="Color" />

                  <InputField.multiline placeholder="Placeholder" />
                  <InputField.multiline leftIcon="uploadCloud" placeholder="Placeholder" />
                  <InputField.multiline rightIcon="uploadCloud" placeholder="Placeholder" />

                  <FormRow>
                     <InputField placeholder="Hello" />
                     <InputField placeholder="Hello" />
                  </FormRow>

                  <FormRow.withTitle title="Title" description="Description">
                     <InputField placeholder="Hello" />
                  </FormRow.withTitle>

                  <FormRow.withTitle icon="trash" title="Title" description="Description">
                     <InputField placeholder="Hello" />
                  </FormRow.withTitle>

                  <FormRow.withTitle
                     title="Title"
                     titleAs="h4"
                     description="Description"
                     descriptionFontSize={14}
                     noBreakingPoint
                     alignChildren="flex-end"
                  >
                     <Text color={theme.colors.primary}>Hello</Text>
                  </FormRow.withTitle>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="dropdown">
               <Div.column gap={theme.styles.space}>
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3", disabled: true },
                     ]}
                  />
                  <Dropdown
                     label="Dropdown with option dividers"
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     renderOptionDivider={() => (
                        <Text
                           fontSize={12}
                           color={theme.colors.textSecondary}
                           paddingTop={theme.styles.gap}
                           paddingBottom={theme.styles.gap / 2}
                           paddingInline={theme.styles.space}
                        >
                           Divider
                        </Text>
                     )}
                  />
                  <Dropdown.countries />
                  <Dropdown.countries withSearch />
                  <Dropdown.language />
                  <Dropdown.language isSmall />
                  <Dropdown
                     options={[
                        { label: "Option 1 hello", value: "1" },
                        { label: "Option 2 this", value: "2" },
                        { label: "Option 3 ll", value: "3" },
                     ]}
                     withSearch
                  />
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     disabled
                  />
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     label="Label"
                     leftIcon="uploadCloud"
                     width={300}
                  />
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     label="Label"
                     placeholder="Placeholder"
                     renderOption={(option) => (
                        <Div.row alignItems="center" gap={theme.styles.gap}>
                           <Div
                              width={20}
                              height={20}
                              borderRadius={theme.styles.borderRadius / 2}
                              backgroundColor="red"
                           />
                           <Text>{option.label}</Text>
                        </Div.row>
                     )}
                  />
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     label="Label"
                     placeholder="Placeholder"
                     required
                  />
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     label="Label"
                     placeholder="Placeholder"
                     leftIcon="uploadCloud"
                     required
                     errorText="This is an error"
                     marginBottom={20}
                  />
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     label="With debounce"
                     withSearch
                     withDebounce
                  />
                  <Dropdown
                     options={[
                        { label: "Option 1", value: "1" },
                        { label: "Option 2", value: "2" },
                        { label: "Option 3", value: "3" },
                     ]}
                     label="With multiselect"
                     withSearch
                     withMultiselect
                  />
                  <Dropdown
                     options={[
                        {
                           label: "Option 1",
                           value: "1",
                           renderType: "chip.colored",
                           chipProps: { color: "#ff0000" },
                        },
                        {
                           label: "Option 2",
                           value: "2",
                           renderType: "chip.colored",
                           chipProps: { color: "#00ff00" },
                        },
                        {
                           label: "Option 3",
                           value: "3",
                           renderType: "chip.colored",
                           chipProps: { color: "#0000ff" },
                        },
                     ]}
                     label="With multiselect"
                     withSearch
                     withMultiselect
                  />
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="toggleInput">
               <Div.column gap={theme.styles.space}>
                  <ToggleInput.checkbox />
                  <ToggleInput.checkbox label="Label" />
                  <ToggleInput.checkbox label="Label green" activeColor="green" />
                  <ToggleInput.checkbox text="Some text here" />
                  <ToggleInput.checkbox text="Some text here" required />
                  <ToggleInput.checkbox label="Label" text="Some text here" />
                  <ToggleInput.checkbox label="Label" text="Some text here" required />
                  <ToggleInput.checkbox label="Label" text="Some text here" errorText="This is an error" />
                  <ToggleInput.checkbox label="Label" text="Some text here" disabled />

                  <ToggleInput.checkbox textAdvanced={<Text>Some text here that is advanced</Text>} />
                  <ToggleInput.checkbox textAdvanced={<Text>Some text here that is advanced</Text>} required />

                  <ToggleInput.radiobutton />
                  <ToggleInput.radiobutton label="Label" />
                  <ToggleInput.radiobutton label="Label green" activeColor="green" />
                  <ToggleInput.radiobutton text="Some text here" />
                  <ToggleInput.radiobutton label="Label" text="Some text here" />
                  <ToggleInput.radiobutton label="Label" text="Some text here" errorText="This is an error" />
                  <ToggleInput.radiobutton label="Label" text="Some text here" disabled />

                  <ToggleInput.switch />
                  <ToggleInput.switch label="Label" />
                  <ToggleInput.switch label="Label green" inactiveBackgroundColor="green" />
                  <ToggleInput.switch label="Label green" activeBackgroundColor="green" />
                  <ToggleInput.switch label="Label green" activeColor="green" />
                  <ToggleInput.switch label="Label green" inactiveColor="green" />
                  <ToggleInput.switch text="Some text here" />
                  <ToggleInput.switch label="Label" text="Some text here" />
                  <ToggleInput.switch label="Label" text="Some text here" errorText="This is an error" />
                  <ToggleInput.switch label="Label" text="Some text here" disabled />
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="form">
               <Div.column gap={theme.styles.space * 10}>
                  <Form
                     form={form}
                     gap={theme.styles.gap}
                     submitButtonText="Create"
                     submitButtonLoaderName="testLoader"
                     onClickCancel={() => {}}
                  >
                     <InputField placeholder="Name" {...form.getInputFieldProps("name")} />
                     <InputField.email {...form.getInputFieldProps("email")} />
                     <InputField.phoneNumber {...form.getInputFieldProps("phone")} />

                     <InputField placeholder="Name" type="number" {...form.getInputFieldProps("number")} />
                     <InputField.date label="Date" {...form.getInputFieldProps("date")} />

                     <Dropdown
                        options={[
                           { label: "Option 1 hello", value: 1 },
                           { label: "Option 2 this", value: 2 },
                           { label: "Option 3 ll", value: 3 },
                        ]}
                        withSearch
                        // onChange={(value) => {}}
                        {...form.getDropdownFieldProps("option")}
                     />

                     <Dropdown
                        options={[
                           { label: "Option 1 hello multiselect", value: 1 },
                           { label: "Option 2 this multiselect", value: 2 },
                           { label: "Option 3 ll multiselect", value: 3 },
                        ]}
                        label="With multiselect"
                        withMultiselect
                        // onChange={(value) => {}}
                        {...form.getDropdownFieldProps("numbers")}
                     />

                     <ToggleInput.checkbox
                        label="Label"
                        text="With Surprise"
                        {...form.getCheckboxProps("withSurprise")}
                     />

                     <ToggleInput.radiobutton text="Apple" {...form.getRadioButtonProps("fruit", "apple")} />
                     <ToggleInput.radiobutton text="Banana" {...form.getRadioButtonProps("fruit", "banana")} />
                     <ToggleInput.radiobutton text="Orange" {...form.getRadioButtonProps("fruit", "orange")} />

                     <ToggleInput.switch text="Can Delete" {...form.getSwitchProps("canDelete")} />

                     <FormRow.withTitle title="Title" description="Description" withActions={form.isDirty}>
                        <InputField placeholder="Hello" {...form.getInputFieldProps("name")} />
                     </FormRow.withTitle>
                  </Form>

                  <Form form={form} withDividers submitButtonText="Create" onClickCancel={() => {}}>
                     <FormRow.withTitle title="Title" description="Description" required withActions={form.isDirty}>
                        <InputField placeholder="Hello" {...form.getInputFieldProps("name")} />
                     </FormRow.withTitle>
                     <FormRow.withTitle title="Title" description="Description" withActions={form.isDirty}>
                        <InputField placeholder="Hello" {...form.getInputFieldProps("name")} />
                     </FormRow.withTitle>
                     <FormRow.withTitle title="Title" description="Description" isLoading withActions={form.isDirty}>
                        <InputField placeholder="Hello" {...form.getInputFieldProps("name")} />
                     </FormRow.withTitle>
                  </Form>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="button">
               <Div.column gap={theme.styles.space}>
                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Button text="Hello there" href="/" />
                     <Button.secondary text="Hello there" href="/" />
                     <Button.destructive text="Hello there" href="/" />
                     <Button.text text="Hello there" href="/" />
                     <Button.icon icon="XMark" href="/" />
                     <Button.upload href="/" />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Button text="Hello there" />
                     <Button.secondary text="Hello there" />
                     <Button.destructive text="Hello there" />
                     <Button.text text="Hello there" />
                     <Button.icon icon="XMark" />
                     <Button.upload />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Button text="Hello there" icon="trash" />
                     <Button.secondary text="Hello there" icon="trash" />
                     <Button.destructive text="Hello there" icon="trash" />
                     <Button.text text="Hello there" icon="trash" />
                     <Button.icon icon="trash" />
                     <Button.upload icon="trash" />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Button text="Hello there" isSmall />
                     <Button.secondary text="Hello there" isSmall />
                     <Button.secondary text="Hello there" isSmall disabled />
                     <Button.destructive text="Hello there" isSmall />
                     <Button.text text="Hello there" isSmall />
                     <Button.icon icon="XMark" />
                     <Button.upload isSmall />
                  </Div.row>

                  <Div.row alignItems="center" gap={theme.styles.gap} overflowX="auto">
                     <Button text="Hello there" isLoading />
                     <Button.secondary text="Hello there" isLoading />
                     <Button.destructive text="Hello there" isLoading />
                     <Button.text text="Hello there" isLoading />
                     <Button.icon icon="XMark" isLoading />
                     <Button.upload isLoading />
                  </Div.row>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="modal">
               <Div.column gap={theme.styles.space}>
                  <Button text="Open modal" onClick={() => modalRef.current?.open()} />
                  <Button text="Open modal with title" onClick={() => modalWithTitleRef.current?.open()} />
                  <Button text="Open modal with foldable" onClick={() => modalWithFoldableRef.current?.open()} />
                  <Button text="Open modal without close " onClick={() => modalWithoutCloseRef.current?.open()} />
                  <Button
                     text="Open modal with outsideElement"
                     onClick={() => modalWithOutsideElementRef.current?.open()}
                  />
                  <Button text="Open modal dark" onClick={() => modalDarkRef.current?.open()} />
                  <Button text="Open modal ith tooltip" onClick={() => modalWithTooltipRef.current?.open()} />
                  <Button text="Open confirmation modal" onClick={() => confirmationModalRef.current?.open()} />
                  <Button text="Open destructive modal" onClick={() => destructiveModalRef.current?.open()} />
               </Div.column>

               <Modal name="awd" ref={modalRef}>
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit. Beatae cumque tempore qui?
               </Modal>

               <Modal title="My Modal" description="Lorem ipsum dolor sit amet" ref={modalWithTitleRef}>
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit. Beatae cumque tempore qui?
               </Modal>

               <Modal
                  title="My Modal With Foldable"
                  description="Lorem ipsum dolor sit amet"
                  ref={modalWithFoldableRef}
               >
                  <Foldable
                     icon="magnifyingGlass"
                     title="Lorem ipsum dolor"
                     description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum"
                  >
                     <Div.column gap={theme.styles.gap}>
                        <Text>
                           Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                           error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                           harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                           reprehenderit. Consequatur, vel.
                        </Text>

                        <Dropdown
                           options={[
                              { label: "Option 1", value: "1" },
                              { label: "Option 2", value: "2" },
                              { label: "Option 3", value: "3" },
                           ]}
                        />
                     </Div.column>
                  </Foldable>
               </Modal>

               <Modal
                  title="My Modal With Foldable"
                  description="Lorem ipsum dolor sit amet"
                  withoutCloseButton
                  ref={modalWithoutCloseRef}
               >
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit. Beatae cumque tempore qui?
                  <Button text="Close" onClick={() => modalWithoutCloseRef.current?.close()} />
               </Modal>

               <Modal name="awd" outsideComponentAbove={<Div.box>awd</Div.box>} ref={modalWithOutsideElementRef}>
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit. Beatae cumque tempore qui?
               </Modal>

               <Modal
                  title="My Modal"
                  titleColor={theme.colors.base}
                  backgroundColor={theme.colors.label}
                  closeButtonLight
                  ref={modalDarkRef}
               >
                  <Text color={theme.colors.base}>
                     Lorem ipsum dolor sit amet, consectetur adipisicing elit. Beatae cumque tempore qui?
                  </Text>
               </Modal>

               <Modal title="My Modal" ref={modalWithTooltipRef}>
                  <Tooltip content="hello there" trigger="click">
                     <Text>Lorem ipsum dolor sit amet, consectetur adipisicing elit. Beatae cumque tempore qui?</Text>
                  </Tooltip>
               </Modal>

               <Modal.confirmation ref={confirmationModalRef} />

               <Modal.destructive ref={destructiveModalRef} />
            </Tabs.content>

            <Tabs.content tabId="table">
               <Div.column gap={theme.styles.space}>
                  <Table
                     columns={[
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={[]}
                  />
                  <Table
                     columns={[
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                           renderLabel: (label) => (
                              <Div.row alignItems="center" gap={theme.styles.gap}>
                                 <Text color="red">{label}</Text>
                                 <Button.icon icon="infoI" />
                              </Div.row>
                           ),
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={[]}
                     isLoading
                  />
                  <Table
                     columns={[
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={data}
                     withStickyHeader
                     getRowStyle={(item) => ({
                        color: item.id === 2 ? theme.colors.base : undefined,
                        backgroundColor: item.id === 2 ? theme.colors.error : undefined,
                     })}
                     containsOverflowComponents
                  />
                  <Table
                     columns={[
                        {
                           type: "checkbox",
                           getToggleInputProps: {
                              onChange: (checked, value) => {
                                 console.log(checked, value);
                              },
                           },
                        },
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 60 + theme.styles.gap + 32,
                           filter: "number",
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Date",
                           keyName: "date",
                           filter: "date",
                           getValue: (value) => new Date(value.date),
                           presets: [
                              "lastMonth",
                              "lastWeek",
                              "yesterday",
                              "today",
                              "tomorrow",
                              "thisWeek",
                              "thisMonth",
                              "thisYear",
                           ],
                        },
                        {
                           type: "text",
                           label: "Color",
                           keyName: "color",
                           filter: "list",
                           withTotalNumber: true,
                           withSearch: true,
                           list: data.reduce<TableListFilterListItem[]>((previousValue, currentValue) => {
                              previousValue.push({
                                 value: currentValue.color,
                                 label: `${currentValue.color[0].toUpperCase()}${currentValue.color.slice(1)}`,
                              });

                              return previousValue;
                           }, []),
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={data}
                  />
                  <Table
                     columns={[
                        {
                           type: "checkbox",
                        },
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                        {
                           type: "element",
                           width: 50,
                           clickStopPropagation: true,
                           render: () => (
                              <Tooltip
                                 content={
                                    <>
                                       <Tooltip.item text="Hello" />
                                    </>
                                 }
                                 contentMinWidth={200}
                                 asContextMenu
                                 withArrow
                                 align="right"
                                 trigger="click"
                              >
                                 <Button.icon icon="filter" />
                              </Tooltip>
                           ),
                        },
                     ]}
                     data={data2}
                     onClickRow={(item) => console.log(item.id)}
                     onClickAllCheckboxes={() => {}}
                  />
                  <Table
                     columns={[
                        {
                           type: "image",
                           label: "Image",
                           getImageProps: (item) => ({
                              src: item.image,
                           }),
                        },
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={data}
                  />

                  <Table
                     columns={[
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={data}
                     pageSize={3}
                     onClickRow={(...cons) => console.log(...cons)}
                     containsOverflowComponents
                  />

                  <Table
                     columns={[
                        {
                           type: "expand",
                           onlyOneExpanded: true,
                           render: (item) => {
                              return <Text>Hello there: {item.name}</Text>;
                           },
                        },
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={data}
                  />

                  <Table
                     columns={[
                        {
                           type: "expand",
                           render: () => (
                              <Table
                                 columns={[
                                    {
                                       type: "text",
                                       label: "ID",
                                       keyName: "id",
                                       width: 52,
                                    },
                                    {
                                       type: "text",
                                       label: "Name",
                                       keyName: "name",
                                    },
                                    {
                                       type: "text",
                                       label: "Email",
                                       keyName: "email",
                                    },
                                    {
                                       type: "text",
                                       label: "Age",
                                       keyName: "age",
                                       align: "center",
                                       width: 70,
                                    },
                                 ]}
                                 data={data}
                                 isInsideTableExpandRow
                              />
                           ),
                        },
                        {
                           type: "text",
                           label: "ID",
                           keyName: "id",
                           width: 52,
                        },
                        {
                           type: "text",
                           label: "Name",
                           keyName: "name",
                        },
                        {
                           type: "text",
                           label: "Email",
                           keyName: "email",
                        },
                        {
                           type: "text",
                           label: "Age",
                           keyName: "age",
                           align: "center",
                           width: 70,
                        },
                     ]}
                     data={data}
                  />
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="foldable">
               <Div.column gap={theme.styles.space}>
                  <Foldable title="Lorem ipsum dolor">
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>
                  </Foldable>

                  <Foldable
                     icon="magnifyingGlass"
                     title="Lorem ipsum dolor"
                     description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum"
                  >
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>
                  </Foldable>

                  <Foldable
                     title="Lorem ipsum dolor"
                     description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum"
                     arrowPosition="left"
                  >
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>
                  </Foldable>

                  <Foldable
                     icon="magnifyingGlass"
                     title="Lorem ipsum dolor"
                     titleColor="red"
                     titleRightElement={<Text>Hello</Text>}
                     description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum"
                     rightElement={<Text>Hello</Text>}
                  >
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>
                  </Foldable>

                  <Foldable
                     image="logo"
                     title="Lorem ipsum dolor"
                     description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum"
                  >
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>
                  </Foldable>

                  <Foldable.box title="Lorem ipsum dolor">
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>
                  </Foldable.box>

                  <Foldable.box
                     icon="magnifyingGlass"
                     title="Lorem ipsum dolor"
                     description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum"
                  >
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>
                  </Foldable.box>

                  <Foldable.box
                     image="logo"
                     title="Lorem ipsum dolor"
                     description="Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum"
                  >
                     <Text>
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                        error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                        harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                        reprehenderit. Consequatur, vel.
                     </Text>

                     <Button text="Change height" onClick={setBigHeight.toggle} />

                     {bigHeight && (
                        <Text>
                           Lorem ipsum dolor sit amet consectetur adipisicing elit. Dolorum, ullam, necessitatibus harum
                           error voluptas natus iste labore amet, itaque enim quae delectus exercitationem! Ullam saepe,
                           harum deserunt qui labore officiis id nisi atque nobis laudantium impedit adipisci
                           reprehenderit. Consequatur, vel.
                        </Text>
                     )}
                  </Foldable.box>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="tooltip">
               <Div.column gap={theme.styles.space}>
                  <Div.row gap={theme.styles.gap} flexWrap="wrap">
                     <Tooltip
                        content={<Text>This is a tooltip that appears on hover</Text>}
                        contentMinWidth={220}
                        position="top"
                        withArrow
                     >
                        <Button text="Hover me (top)" />
                     </Tooltip>

                     <Tooltip content="Hello" position="top" withArrow>
                        <Button text="Hover me (top) 2" />
                     </Tooltip>

                     <Tooltip content="Hello" position="top" withArrow isSmall>
                        <Button text="Hover me (top) 2 small" />
                     </Tooltip>

                     <Tooltip
                        content={
                           <Div.column gap={theme.styles.gap}>
                              <Text fontWeight="bold">Rich Content Tooltip</Text>
                              <Text>You can put any content in tooltips</Text>
                              <Divider.horizontal />
                              <Text color={theme.colors.textSecondary}>Including multiple elements</Text>
                           </Div.column>
                        }
                        contentMinWidth={220}
                        position="bottom"
                        withArrow
                     >
                        <Button text="Hover me (bottom)" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Left positioned tooltip Left positioned tooltip Left positioned tooltip</Text>}
                        contentMinWidth={220}
                        position="left"
                        withArrow
                     >
                        <Button text="Hover me (left)" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Right positioned tooltip</Text>}
                        contentMinWidth={220}
                        position="right"
                        withArrow
                     >
                        <Button text="Hover me (right)" />
                     </Tooltip>
                  </Div.row>

                  <Div.row gap={theme.styles.gap} flexWrap="wrap">
                     <Tooltip
                        content={<Text>This tooltip appears on click</Text>}
                        contentMinWidth={220}
                        position="top"
                        trigger="click"
                     >
                        <Button text="Click me (top)" />
                     </Tooltip>

                     <Tooltip
                        content={
                           <Div.column gap={theme.styles.gap}>
                              <Text fontWeight="bold">Interactive Tooltip</Text>
                              <Text>This tooltip stays open until you click elsewhere</Text>
                              <Button text="A button inside tooltip" marginTop={theme.styles.gap} />
                           </Div.column>
                        }
                        contentMinWidth={220}
                        position="bottom"
                        trigger="click"
                        withArrow
                     >
                        <Button text="Click me (bottom)" />
                     </Tooltip>
                  </Div.row>

                  <Div.row gap={theme.styles.gap} flexWrap="wrap">
                     <Tooltip
                        content={<Text color={theme.colors.base}>Custom background color</Text>}
                        contentMinWidth={220}
                        backgroundColor={theme.colors.success}
                     >
                        <Button text="Custom colors" />
                     </Tooltip>

                     <Tooltip
                        content={<Text color={theme.colors.base}>Custom background color</Text>}
                        contentMinWidth={220}
                        backgroundColor={theme.colors.success}
                        withArrow
                     >
                        <Button text="Custom colors arrow" />
                     </Tooltip>

                     <Tooltip content={<Text>No arrow tooltip</Text>} contentMinWidth={220}>
                        <Button text="No arrow" />
                     </Tooltip>
                  </Div.row>

                  <Div.row gap={theme.styles.gap} flexWrap="wrap">
                     <Tooltip
                        content={
                           <>
                              <Tooltip.sectionTitle text="Section title" />
                              <Tooltip.item icon="filter" text="Hello there" />
                              <Tooltip.item icon="filter" text="Hello there" isActive />
                              <Tooltip.item icon="filter" text="Hello there" description="Something else" />
                              <Tooltip.divider />
                              <Tooltip.item text="Something else again" />
                              <Tooltip.item text="A one disbaled" disabled />
                           </>
                        }
                        contentMinWidth={220}
                        asContextMenu
                        trigger="click"
                        align="left"
                        withArrow
                        isTabAccessed
                     >
                        <Image.profileImage letters="KV" cursor="pointer" />
                     </Tooltip>
                  </Div.row>

                  <Text fontWeight="bold">Alignment without arrow (tooltip edge aligned to trigger edge)</Text>
                  <Div.row gap={theme.styles.gap} flexWrap="wrap">
                     <Tooltip content={<Text>Aligned to the left edge of the trigger</Text>} align="left">
                        <Button text="Bottom / left" />
                     </Tooltip>

                     <Tooltip content={<Text>Aligned to the center of the trigger</Text>} align="center">
                        <Button text="Bottom / center" />
                     </Tooltip>

                     <Tooltip content={<Text>Aligned to the right edge of the trigger</Text>} align="right">
                        <Button text="Bottom / right" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Aligned to the top edge of the trigger</Text>}
                        position="right"
                        align="top"
                     >
                        <Button text="Right / top" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Aligned to the bottom edge of the trigger</Text>}
                        position="right"
                        align="bottom"
                     >
                        <Button text="Right / bottom" />
                     </Tooltip>
                  </Div.row>

                  <Text fontWeight="bold">Alignment with arrow (arrow anchored to the center of the trigger)</Text>
                  <Div.row gap={theme.styles.gap} flexWrap="wrap">
                     <Tooltip content={<Text>Arrow points at the trigger center</Text>} align="left" withArrow>
                        <Button text="Bottom / left" />
                     </Tooltip>

                     <Tooltip content={<Text>Arrow points at the trigger center</Text>} align="center" withArrow>
                        <Button text="Bottom / center" />
                     </Tooltip>

                     <Tooltip content={<Text>Arrow points at the trigger center</Text>} align="right" withArrow>
                        <Button text="Bottom / right" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Arrow points at the trigger center</Text>}
                        position="top"
                        align="left"
                        withArrow
                     >
                        <Button text="Top / left" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Arrow points at the trigger center</Text>}
                        position="top"
                        align="right"
                        withArrow
                     >
                        <Button text="Top / right" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Arrow points at the trigger center</Text>}
                        position="right"
                        align="top"
                        withArrow
                     >
                        <Button text="Right / top" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Arrow points at the trigger center</Text>}
                        position="left"
                        align="bottom"
                        withArrow
                     >
                        <Button text="Left / bottom" />
                     </Tooltip>
                  </Div.row>

                  <Text fontWeight="bold">
                     Viewport clamping (tooltips are pushed inside the screen without switching sides)
                  </Text>
                  <Div.row justifyContent="space-between" gap={theme.styles.gap}>
                     <Tooltip
                        content={<Text>This tooltip would overflow the left edge, so it is pushed to the right</Text>}
                        contentMinWidth={320}
                        position="left"
                        withArrow
                     >
                        <Button text="Left edge (position left)" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>This tooltip would overflow the right edge, so it is pushed to the left</Text>}
                        contentMinWidth={320}
                        position="right"
                        withArrow
                     >
                        <Button text="Right edge (position right)" />
                     </Tooltip>
                  </Div.row>

                  <Div.row justifyContent="space-between" gap={theme.styles.gap}>
                     <Tooltip
                        content={<Text>Right aligned tooltip near the left edge gets clamped inside the viewport</Text>}
                        contentMinWidth={320}
                        align="right"
                        withArrow
                     >
                        <Button text="Left edge (align right)" />
                     </Tooltip>

                     <Tooltip
                        content={<Text>Left aligned tooltip near the right edge gets clamped inside the viewport</Text>}
                        contentMinWidth={320}
                        align="left"
                        withArrow
                     >
                        <Button text="Right edge (align left)" />
                     </Tooltip>
                  </Div.row>
               </Div.column>
            </Tabs.content>

            <Tabs.content tabId="-">
               <Div.column gap={theme.styles.space}></Div.column>
            </Tabs.content>
         </Tabs>

         <Div.column gap={theme.styles.space} marginBottom={theme.styles.space} marginTop={theme.styles.space * 2}>
            <ColorThemeSwitch />
            <ColorThemeSwitch.withText />
            <ColorThemeSwitch.withText withMoon />

            <Button text="Togle Hidden Tab" onClick={setWithHiddenTab.toggle} />
         </Div.column>
      </>
   );
}

export default memo(Home);
